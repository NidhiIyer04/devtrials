/**
 * The DevTrials code runtime. Runs player JavaScript (CommonJS style: require / module.exports)
 * against tests, measuring Flux (computational work) and Aether (allocations).
 *
 * It has no DOM dependencies, so it runs both inside a Web Worker (in the game)
 * and in Node (in the project's own test suite).
 */
import { instrument } from './instrument';
import { isTestFile } from './paths';
import {
  DEFAULT_AETHER_BUDGET,
  DEFAULT_FLUX_BUDGET,
  type FileMap,
  type Job,
  type JobResult,
  type TestResult,
} from './types';

class FluxExceeded extends Error {
  constructor(budget: number) {
    super(`Flux budget exceeded (${budget.toLocaleString('en-US')}). Infinite loop, or a very slow algorithm?`);
    this.name = 'FluxExceeded';
  }
}

class AetherExceeded extends Error {
  constructor(budget: number) {
    super(`Aether budget exceeded (${budget.toLocaleString('en-US')} allocations). Something keeps creating objects.`);
    this.name = 'AetherExceeded';
  }
}

class AssertionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssertionError';
  }
}

export { isTestFile } from './paths';

/** Resolves a require() specifier relative to the requiring file. */
export function resolvePath(from: string, spec: string, files: FileMap): string | null {
  if (!spec.startsWith('.')) return null;
  const baseParts = from.split('/').slice(0, -1);
  for (const part of spec.split('/')) {
    if (part === '.' || part === '') continue;
    if (part === '..') baseParts.pop();
    else baseParts.push(part);
  }
  const joined = baseParts.join('/');
  for (const candidate of [joined, `${joined}.js`, `${joined}/index.js`]) {
    if (candidate in files) return candidate;
  }
  return null;
}

// ---------- formatting ----------

export function formatValue(value: unknown, depth = 0): string {
  if (typeof value === 'string') return depth === 0 ? value : JSON.stringify(value);
  if (typeof value === 'number') return Object.is(value, -0) ? '-0' : String(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (depth > 3) return '…';
  if (Array.isArray(value)) return `[${value.map((v) => formatValue(v, depth + 1)).join(', ')}]`;
  if (value instanceof Map) {
    return `Map(${value.size}) {${[...value.entries()].map(([k, v]) => `${formatValue(k, depth + 1)} => ${formatValue(v, depth + 1)}`).join(', ')}}`;
  }
  if (value instanceof Set) return `Set(${value.size}) {${[...value].map((v) => formatValue(v, depth + 1)).join(', ')}}`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return `{ ${entries.map(([k, v]) => `${k}: ${formatValue(v, depth + 1)}`).join(', ')} }`;
  }
  return String(value);
}

// ---------- expect ----------

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !deepEqual(v, b.get(k))) return false;
    return true;
  }
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const v of a) if (!b.has(v)) return false;
    return true;
  }
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

type Matchers = Record<string, (...args: unknown[]) => void>;

function makeExpect() {
  return function expect(actual: unknown) {
    const build = (negate: boolean): Matchers => {
      const check = (pass: boolean, message: string) => {
        if (pass === negate) throw new AssertionError(negate ? `Expected NOT: ${message}` : message);
      };
      const show = (v: unknown) => formatValue(v, 1);
      return {
        toBe: (expected) => check(Object.is(actual, expected), `expected ${show(actual)} to be ${show(expected)}`),
        toEqual: (expected) => check(deepEqual(actual, expected), `expected ${show(actual)} to equal ${show(expected)}`),
        toStrictEqual: (expected) => check(deepEqual(actual, expected), `expected ${show(actual)} to equal ${show(expected)}`),
        toBeCloseTo: (expected, digits = 2) => {
          const tolerance = Math.pow(10, -(digits as number)) / 2;
          check(
            typeof actual === 'number' && Math.abs(actual - (expected as number)) < tolerance,
            `expected ${show(actual)} to be close to ${show(expected)}`,
          );
        },
        toBeTruthy: () => check(Boolean(actual), `expected ${show(actual)} to be truthy`),
        toBeFalsy: () => check(!actual, `expected ${show(actual)} to be falsy`),
        toBeNull: () => check(actual === null, `expected ${show(actual)} to be null`),
        toBeUndefined: () => check(actual === undefined, `expected ${show(actual)} to be undefined`),
        toBeDefined: () => check(actual !== undefined, `expected value to be defined`),
        toBeGreaterThan: (n) => check((actual as number) > (n as number), `expected ${show(actual)} > ${show(n)}`),
        toBeGreaterThanOrEqual: (n) => check((actual as number) >= (n as number), `expected ${show(actual)} >= ${show(n)}`),
        toBeLessThan: (n) => check((actual as number) < (n as number), `expected ${show(actual)} < ${show(n)}`),
        toBeLessThanOrEqual: (n) => check((actual as number) <= (n as number), `expected ${show(actual)} <= ${show(n)}`),
        toContain: (item) => {
          const ok =
            typeof actual === 'string'
              ? actual.includes(item as string)
              : Array.isArray(actual) && actual.some((x) => Object.is(x, item));
          check(ok, `expected ${show(actual)} to contain ${show(item)}`);
        },
        toHaveLength: (n) =>
          check(
            actual != null && (actual as { length: number }).length === n,
            `expected length ${show((actual as { length?: number })?.length)} to be ${show(n)}`,
          ),
        toThrow: (expected) => {
          if (typeof actual !== 'function') throw new AssertionError('toThrow() needs a function: expect(() => ...).toThrow()');
          let threw = false;
          let error: unknown;
          try {
            (actual as () => unknown)();
          } catch (e) {
            if (e instanceof FluxExceeded || e instanceof AetherExceeded) throw e;
            threw = true;
            error = e;
          }
          let pass = threw;
          if (threw && expected !== undefined) {
            const msg = error instanceof Error ? error.message : String(error);
            pass = expected instanceof RegExp ? expected.test(msg) : msg.includes(String(expected));
          }
          check(pass, threw ? `expected error matching ${show(expected)}, got "${formatValue(error)}"` : 'expected function to throw');
        },
      };
    };
    const matchers = build(false) as Matchers & { not: Matchers };
    matchers.not = build(true);
    return matchers;
  };
}

// ---------- execution ----------

interface Meter {
  flux: number;
  aether: number;
  fluxLimit: number;
  aetherLimit: number;
  totalFlux: number;
  totalAether: number;
  fluxExceeded: boolean;
  aetherExceeded: boolean;
}

interface RegisteredTest {
  name: string;
  fn: () => unknown;
}

function errorMessage(e: unknown): string {
  if (e instanceof Error) {
    return e.name === 'AssertionError' || e.name === 'Error' ? e.message : `${e.name}: ${e.message}`;
  }
  return `Thrown: ${formatValue(e)}`;
}

export async function runJob(job: Job): Promise<JobResult> {
  const fluxBudget = job.fluxBudget ?? DEFAULT_FLUX_BUDGET;
  const aetherBudget = job.aetherBudget ?? DEFAULT_AETHER_BUDGET;
  const meter: Meter = {
    flux: 0,
    aether: 0,
    fluxLimit: fluxBudget,
    aetherLimit: aetherBudget,
    totalFlux: 0,
    totalAether: 0,
    fluxExceeded: false,
    aetherExceeded: false,
  };
  const logs: string[] = [];
  const errors: string[] = [];
  const tests: TestResult[] = [];

  const resetMeter = () => {
    meter.totalFlux += meter.flux;
    meter.totalAether += meter.aether;
    meter.flux = 0;
    meter.aether = 0;
  };

  const __flux = () => {
    if (++meter.flux > meter.fluxLimit) {
      meter.fluxExceeded = true;
      throw new FluxExceeded(meter.fluxLimit);
    }
  };
  const __aether = <T,>(value: T): T => {
    if (++meter.aether > meter.aetherLimit) {
      meter.aetherExceeded = true;
      throw new AetherExceeded(meter.aetherLimit);
    }
    return value;
  };

  const consoleShim = {
    log: (...args: unknown[]) => logs.push(args.map((a) => formatValue(a)).join(' ')),
    info: (...args: unknown[]) => logs.push(args.map((a) => formatValue(a)).join(' ')),
    warn: (...args: unknown[]) => logs.push(args.map((a) => formatValue(a)).join(' ')),
    error: (...args: unknown[]) => logs.push(args.map((a) => formatValue(a)).join(' ')),
  };
  const expect = makeExpect();

  // Compile cache: instrumenting is the expensive part, module state is not cached between files.
  const compiled = new Map<string, string>();
  const compile = (path: string, source: string): string => {
    let code = compiled.get(path);
    if (code === undefined) {
      code = isTestFile(path) || path.startsWith('__') ? source : instrument(source);
      compiled.set(path, code);
    }
    return code;
  };

  /** Loads `entry` with a fresh module cache. Test-registration hooks are passed in. */
  const load = (files: FileMap, entry: string, source: string, register: (name: string, fn: () => unknown) => void) => {
    const cache = new Map<string, { exports: unknown }>();
    const prefix: string[] = [];
    const describe = (name: string, fn: () => void) => {
      prefix.push(name);
      try {
        fn();
      } finally {
        prefix.pop();
      }
    };
    const test = (name: string, fn: () => unknown) => register([...prefix, name].join(' › '), fn);

    const requireFrom = (from: string) => (spec: string) => {
      const resolved = resolvePath(from, spec, files);
      if (!resolved) throw new Error(`Cannot find module '${spec}' (from ${from})`);
      const hit = cache.get(resolved);
      if (hit) return hit.exports;
      const module = { exports: {} as unknown };
      cache.set(resolved, module);
      execute(resolved, files[resolved], module);
      return module.exports;
    };

    const execute = (path: string, src: string, module: { exports: unknown }) => {
      let code: string;
      try {
        code = compile(path, src);
      } catch (e) {
        const err = e as Error & { loc?: { line: number; column: number } };
        const where = err.loc ? ` (line ${err.loc.line}, column ${err.loc.column + 1})` : '';
        throw new SyntaxError(`${path}${where}: ${err.message.replace(/\s*\(\d+:\d+\)$/, '')}`);
      }
      // eslint-disable-next-line @typescript-eslint/no-implied-eval
      const factory = new Function(
        'module', 'exports', 'require', '__flux', '__aether', 'console',
        'describe', 'test', 'it', 'expect',
        `"use strict";\n${code}\n//# sourceURL=devtrials:///${path}`,
      );
      factory(module, module.exports, requireFrom(path), __flux, __aether, consoleShim, describe, test, test, expect);
    };

    const module = { exports: {} as unknown };
    cache.set(entry, module);
    execute(entry, source, module);
  };

  // --- tests ---
  for (const file of job.tests ?? []) {
    const registered: RegisteredTest[] = [];
    try {
      load(job.files, file, job.files[file] ?? '', (name, fn) => registered.push({ name, fn }));
    } catch (e) {
      errors.push(`${file}: ${errorMessage(e)}`);
      resetMeter();
      continue;
    }
    resetMeter();
    for (const t of registered) {
      let passed = true;
      let error: string | undefined;
      try {
        await t.fn();
      } catch (e) {
        passed = false;
        error = errorMessage(e);
      }
      tests.push({ file, name: t.name, passed, error, flux: meter.flux });
      resetMeter();
    }
  }

  // --- script ---
  if (job.script !== undefined) {
    const entry = '__script__.js';
    const files = { ...job.files, [entry]: job.script };
    try {
      load(files, entry, job.script, () => {});
    } catch (e) {
      errors.push(errorMessage(e));
    }
    resetMeter();
  }

  return {
    id: job.id,
    tests,
    logs,
    errors,
    flux: meter.totalFlux,
    aether: meter.totalAether,
    fluxExceeded: meter.fluxExceeded,
    aetherExceeded: meter.aetherExceeded,
  };
}

export async function runJobs(jobs: Job[]): Promise<JobResult[]> {
  const out: JobResult[] = [];
  for (const job of jobs) out.push(await runJob(job));
  return out;
}

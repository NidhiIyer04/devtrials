/**
 * Turns test results into DevTrials verdicts.
 *
 *  - A bug is PROVEN when one of the player's tests fails on the original code
 *    and passes once that single bug is fixed (using the trial's reference fix).
 *    That's the difference between guessing at a bug and demonstrating it.
 *  - A bug is FIXED when its sealed "[bug:id]" test passes on the player's current code.
 *  - A REGRESSION is a sealed "[regression]" test, or an originally-passing visible test,
 *    that fails on the player's current code.
 */
import type { FileMap, Job, JobResult, TestResult } from './types';
import { isTestFile } from './paths';
import { SEALED_PATH, type DebugTrial } from '../trials/types';

export function playerTestFiles(files: FileMap): string[] {
  return Object.keys(files)
    .filter((p) => isTestFile(p) && p !== SEALED_PATH)
    .sort();
}

function withoutTests(files: FileMap): FileMap {
  return Object.fromEntries(Object.entries(files).filter(([p]) => !isTestFile(p)));
}

function testsOnly(files: FileMap): FileMap {
  return Object.fromEntries(Object.entries(files).filter(([p]) => isTestFile(p) && p !== SEALED_PATH));
}

export function buildEvaluationJobs(trial: DebugTrial, current: FileMap): Job[] {
  const playerTests = playerTestFiles(current);
  const original = withoutTests(trial.files);
  const tests = testsOnly(current);
  const jobs: Job[] = [
    {
      id: 'current',
      files: { ...current, [SEALED_PATH]: trial.sealedTests },
      tests: [...playerTests, SEALED_PATH],
    },
  ];
  if (playerTests.length > 0) {
    jobs.push({ id: 'original', files: { ...original, ...tests }, tests: playerTests });
    for (const bug of trial.bugs) {
      jobs.push({
        id: `fix:${bug.id}`,
        files: { ...original, [bug.file]: bug.fixedContent, ...tests },
        tests: playerTests,
      });
    }
  }
  return jobs;
}

export interface Verdict {
  playerResults: TestResult[];
  regressionChecks: TestResult[];
  proven: string[];
  provenBy: Record<string, string>;
  fixed: string[];
  regressions: string[];
  loadErrors: string[];
  fluxExceeded: boolean;
  aetherExceeded: boolean;
  flux: number;
  aether: number;
  maxTestFlux: number;
}

const key = (t: TestResult) => `${t.file}::${t.name}`;

export function judge(trial: DebugTrial, results: JobResult[]): Verdict {
  const byId = new Map(results.map((r) => [r.id, r]));
  const current = byId.get('current');
  const currentTests = current?.tests ?? [];

  const playerResults = currentTests.filter((t) => t.file !== SEALED_PATH);
  const sealed = currentTests.filter((t) => t.file === SEALED_PATH);
  const regressionChecks = sealed.filter((t) => t.name.startsWith('[regression]'));

  // Fixed bugs: every sealed test tagged with this bug passes on current code.
  const fixed = trial.bugs
    .filter((bug) => {
      const checks = sealed.filter((t) => t.name.startsWith(`[bug:${bug.id}]`));
      return checks.length > 0 && checks.every((t) => t.passed);
    })
    .map((b) => b.id);

  // Proven bugs: a player test fails on the original and passes with this bug fixed.
  const proven: string[] = [];
  const provenBy: Record<string, string> = {};
  const original = byId.get('original');
  if (original) {
    const failedOnOriginal = new Set(original.tests.filter((t) => !t.passed).map(key));
    for (const bug of trial.bugs) {
      const fixedRun = byId.get(`fix:${bug.id}`);
      if (!fixedRun) continue;
      const witness = fixedRun.tests.find((t) => t.passed && failedOnOriginal.has(key(t)));
      if (witness) {
        proven.push(bug.id);
        provenBy[bug.id] = witness.name;
      }
    }
  }

  // Regressions: sealed regression checks, and original visible tests, now failing.
  // The tests the trial shipped with (they all pass on the original code).
  const shippedTests = new Set(
    Object.entries(trial.files)
      .filter(([p]) => isTestFile(p))
      .flatMap(([p, src]) => [...src.matchAll(/(?:test|it)\(\s*['"`](.+?)['"`]/g)].map((m) => `${p}::${m[1]}`)),
  );
  const regressions = [
    ...regressionChecks.filter((t) => !t.passed).map((t) => t.name.replace('[regression] ', '')),
    ...playerResults
      .filter((t) => !t.passed && shippedTests.has(`${t.file}::${t.name}`))
      .map((t) => `${t.file}: ${t.name}`),
  ];

  const all = results.flatMap((r) => r.tests);
  return {
    playerResults,
    regressionChecks,
    proven,
    provenBy,
    fixed,
    regressions,
    loadErrors: current?.errors ?? [],
    fluxExceeded: results.some((r) => r.fluxExceeded),
    aetherExceeded: results.some((r) => r.aetherExceeded),
    flux: current?.flux ?? 0,
    aether: current?.aether ?? 0,
    maxTestFlux: all.reduce((m, t) => Math.max(m, t.flux), 0),
  };
}

export interface Grade {
  cleared: boolean;
  /** 0 to 100, before any hints are taken off. */
  score: number;
  investigation: number;
  testing: number;
  rootCause: number;
  safety: number;
}

/** What a verdict is worth. The game and the leaderboard check both use this. */
export function grade(trial: DebugTrial, v: Verdict): Grade {
  const total = trial.bugs.length;
  const investigation = new Set([...v.proven, ...v.fixed]).size / total;
  const testing = v.proven.length / total;
  const rootCause = v.fixed.length / total;
  const safety = v.regressions.length === 0 ? 1 : v.regressions.length === 1 ? 0.5 : 0.2;
  return {
    cleared:
      v.fixed.length >= trial.clearAt &&
      v.regressions.length === 0 &&
      v.loadErrors.length === 0 &&
      (!trial.requireProof || v.fixed.every((b) => v.proven.includes(b))),
    score: Math.round(100 * (0.25 * investigation + 0.25 * testing + 0.3 * rootCause + 0.2 * safety)),
    investigation,
    testing,
    rootCause,
    safety,
  };
}

/** Lines changed between two versions of the project (a simple, order-aware line diff). */
export function changeSize(before: FileMap, after: FileMap): { lines: number; files: number } {
  let lines = 0;
  let files = 0;
  const paths = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const path of paths) {
    if (isTestFile(path)) continue;
    const a = (before[path] ?? '').split('\n');
    const b = (after[path] ?? '').split('\n');
    if (before[path] === after[path]) continue;
    // Longest common subsequence on lines.
    const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) {
      for (let j = b.length - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const common = dp[0][0];
    const changed = Math.max(a.length, b.length) - common;
    if (changed > 0) {
      lines += changed;
      files += 1;
    }
  }
  return { lines, files };
}

/** A unified-ish diff for the `diff` command. */
export function lineDiff(before: string, after: string): string[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      out.push(`  ${a[i]}`);
      i++;
      j++;
    } else if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) {
      out.push(`+ ${b[j]}`);
      j++;
    } else {
      out.push(`- ${a[i]}`);
      i++;
    }
  }
  // Keep only changed lines with 2 lines of context.
  const keep = new Set<number>();
  out.forEach((line, idx) => {
    if (!line.startsWith('  ')) for (let k = idx - 2; k <= idx + 2; k++) keep.add(k);
  });
  const trimmed: string[] = [];
  let last = -2;
  out.forEach((line, idx) => {
    if (!keep.has(idx)) return;
    if (idx !== last + 1) trimmed.push('  ···');
    trimmed.push(line);
    last = idx;
  });
  return trimmed;
}

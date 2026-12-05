import { describe, expect, it } from 'vitest';
import { instrument } from './instrument';
import { runJob } from './runtime';
import { changeSize } from './evaluate';

describe('instrument', () => {
  it('keeps code valid while adding Flux and Aether probes', () => {
    const src = `
      const f = (x) => ({ x, list: [x, [x]] });
      function g(n) { let t = 0; for (let i = 0; i < n; i++) t += i; while (false) ; return t; }
      for (const k of [1, 2]) k;
      const m = new Map([[1, 2]]);
      module.exports = { f, g, m };
    `;
    const out = instrument(src);
    expect(out).toContain('__flux()');
    expect(out).toContain('__aether(');
    expect(() => new Function('module', '__flux', '__aether', out)).not.toThrow();
  });
});

describe('runtime', () => {
  it('runs tests and requires modules', async () => {
    const result = await runJob({
      id: 'x',
      files: {
        'math.js': 'function add(a, b) { return a + b; }\nmodule.exports = { add };',
        'tests/math.test.js':
          "const { add } = require('../math');\ntest('adds', () => { expect(add(2, 2)).toBe(4); });\ntest('fails', () => { expect(add(2, 2)).toBe(5); });",
      },
      tests: ['tests/math.test.js'],
    });
    expect(result.tests.map((t) => t.passed)).toEqual([true, false]);
    expect(result.tests[1].error).toContain('expected 4 to be 5');
    expect(result.tests[0].flux).toBeGreaterThan(0);
  });

  it('stops infinite loops with the Flux budget', async () => {
    const result = await runJob({
      id: 'loop',
      files: {
        'spin.js': 'function spin() { while (true) {} }\nmodule.exports = { spin };',
        'tests/spin.test.js': "const { spin } = require('../spin');\ntest('spins', () => { spin(); });\ntest('still runs', () => { expect(1).toBe(1); });",
      },
      tests: ['tests/spin.test.js'],
      fluxBudget: 10_000,
    });
    expect(result.fluxExceeded).toBe(true);
    expect(result.tests[0].passed).toBe(false);
    expect(result.tests[0].error).toContain('Flux budget exceeded');
    expect(result.tests[1].passed).toBe(true);
  });

  it('stops runaway allocation with the Aether budget', async () => {
    const result = await runJob({
      id: 'alloc',
      files: { 'leak.js': 'const bag = []; module.exports = () => { for (;;) bag.push({}); };' },
      script: "require('./leak')();",
      aetherBudget: 1000,
    });
    expect(result.aetherExceeded).toBe(true);
    expect(result.errors[0]).toContain('Aether budget exceeded');
  });

  it('reports syntax errors with a line number', async () => {
    const result = await runJob({
      id: 'syntax',
      files: { 'bad.js': 'function (' },
      script: "require('./bad');",
    });
    expect(result.errors[0]).toMatch(/bad\.js \(line 1/);
  });

  it('captures console output from scripts', async () => {
    const result = await runJob({ id: 's', files: {}, script: 'console.log(0.1 + 0.2, "x", [1, 2]);' });
    expect(result.logs).toEqual(['0.30000000000000004 x [1, 2]']);
  });
});

describe('changeSize', () => {
  it('counts changed lines, ignoring tests', () => {
    expect(changeSize({ 'a.js': 'x\ny\nz' }, { 'a.js': 'x\nY\nz' })).toEqual({ lines: 1, files: 1 });
    expect(changeSize({ 'tests/a.test.js': 'x' }, { 'tests/a.test.js': 'y' })).toEqual({ lines: 0, files: 0 });
  });
});

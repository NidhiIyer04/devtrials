/**
 * Validates every trial's design: the bugs really exist, the reference fixes really
 * fix them, regressions hold, and the proof mechanism works.
 */
import { describe, expect, it } from 'vitest';
import { runJobs } from '../engine/runtime';
import { buildEvaluationJobs, judge } from '../engine/evaluate';
import { TRIALS, findTrial } from './index';
import { SEALED_PATH, type DebugTrial } from './types';
import { potionShop } from './potionShop';

const debugTrials = TRIALS.filter((t): t is DebugTrial => t.kind === 'debug');

async function verdictFor(trial: DebugTrial, files: Record<string, string>) {
  return judge(trial, await runJobs(buildEvaluationJobs(trial, files)));
}

describe.each(debugTrials.map((t) => [t.title, t] as const))('%s', (_title, trial) => {
  it('ships with every bug unfixed, no regressions, and passing visible tests', async () => {
    const v = await verdictFor(trial, trial.files);
    expect(v.fixed).toEqual([]);
    expect(v.regressions).toEqual([]);
    expect(v.loadErrors).toEqual([]);
    expect(v.playerResults.every((t) => t.passed)).toBe(true);
  });

  it('each reference fix fixes exactly its own bug', async () => {
    for (const bug of trial.bugs) {
      const v = await verdictFor(trial, { ...trial.files, [bug.file]: bug.fixedContent });
      expect(v.fixed).toEqual([bug.id]);
      expect(v.regressions).toEqual([]);
    }
  });

  it('all reference fixes together clear the trial', async () => {
    const files = { ...trial.files };
    for (const bug of trial.bugs) files[bug.file] = bug.fixedContent;
    const v = await verdictFor(trial, files);
    expect(v.fixed.sort()).toEqual(trial.bugs.map((b) => b.id).sort());
    expect(v.regressions).toEqual([]);
  });

  it('every sealed test is tagged', () => {
    const names = [...trial.sealedTests.matchAll(/test\(\s*'(.+?)'/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toMatch(/^\[(bug:[a-z-]+|regression)\] /);
  });
});

describe('proof', () => {
  it('a test that fails because of a bug proves it; a broken test proves nothing', async () => {
    const files = {
      ...potionShop.files,
      'tests/mine.test.js': `
const { createShop } = require('../shop');
const { checkout } = require('../checkout');
test('cannot sell more than the shelf holds', () => {
  const shop = createShop({ strength: 2 });
  expect(() => checkout(shop, 'Ivo', [{ potion: 'strength', quantity: 5 }])).toThrow();
});
test('always fails', () => { expect(1).toBe(2); });
`,
    };
    const v = await verdictFor(potionShop, files);
    expect(v.proven).toEqual(['negative-stock']);
  });

  it('the naive >= fix breaks the "last potion" regression', async () => {
    const naive = potionShop.files['inventory.js'].replace(
      'shelves[potion] = this.count(potion) - quantity;',
      "if (quantity >= this.count(potion)) throw new Error('not enough');\n      shelves[potion] = this.count(potion) - quantity;",
    );
    const v = await verdictFor(potionShop, { ...potionShop.files, 'inventory.js': naive });
    expect(v.regressions).toContain('the very last potion on the shelf can be sold');
  });

  it('sealed tests never leak into the player test list', async () => {
    const v = await verdictFor(potionShop, potionShop.files);
    expect(v.playerResults.some((t) => t.file === SEALED_PATH)).toBe(false);
  });
});

describe('trial lookup', () => {
  it('finds trials by code', () => {
    expect(findTrial('01')?.id).toBe('potion-shop');
    expect(findTrial('1')?.id).toBe('potion-shop');
    expect(findTrial('g2')?.id).toBe('gate-lamplighter');
  });
});

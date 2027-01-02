import { describe, expect, it } from 'vitest';
import { toBase64Url } from '../board/codec';
import { cleanName, deservedBadges, myProfile, packProfile, unpackProfile } from './profile';
import { dayKey, newProgress, type GameState, type TrialProgress } from './state';

const state = (progress: Record<string, Partial<TrialProgress>>, more: Partial<GameState> = {}): GameState => ({
  version: 1, activeTrial: null, sageSeen: {}, visits: 1, ...more,
  progress: Object.fromEntries(Object.entries(progress).map(([k, v]) => [k, { ...newProgress({}), ...v }])),
});
const all = ['a', 'b', 'c', 'd'];
const pack = (x: unknown) => toBase64Url(new TextEncoder().encode(JSON.stringify(x)));

describe('badges', () => {
  it('are given for what was really done', () => {
    expect(deservedBadges(state({}))).toEqual([]);
    expect(deservedBadges(state({ 'potion-shop': { proven: ['a'] } }))).toEqual(['witness']);
    expect(deservedBadges(state({ 'potion-shop': { cleared: true, proven: all, fixed: all } }))).toEqual(['witness', 'sweep', 'clean', 'nohints']);
    expect(deservedBadges(state({ 'potion-shop': { cleared: true, proven: all, fixed: all.slice(1), regressionCount: 2, hintsUsed: 1 } }))).toEqual(['witness', 'waker']);
    // One bug is not "every bug in a trial with several".
    expect(deservedBadges(state({ 'gate-lamplighter': { cleared: true, proven: ['a'], fixed: ['a'], hintsUsed: 1 } }))).toEqual(['witness', 'clean']);
    // The Gate's word and number trials have no code to hint about.
    expect(deservedBadges(state({ 'gate-locked': { cleared: true } }))).toEqual([]);
  });
});

describe('a shared profile', () => {
  it('comes back as it was sent', () => {
    const today = dayKey();
    const s = state({ 'potion-shop': { cleared: true, report: { score: 88 } as TrialProgress['report'] } }, { name: 'Zoë 李 🧙', badges: { witness: '2027-01-02' }, activity: { [today]: 12 } });
    const p = unpackProfile(packProfile(myProfile(s)))!;
    expect(p).toMatchObject({ name: 'Zoë 李 🧙', made: today, trials: { '01': 88 }, badges: { witness: '2027-01-02' }, streak: { current: 1, longest: 1, total: 1 } });
    expect(p.activity).toEqual({ [today]: 9 });
  });

  it('ignores anything that does not belong', () => {
    expect(unpackProfile('%%%')).toBeNull();
    expect(unpackProfile(pack({}))).toBeNull();
    expect(unpackProfile(pack([1, '  \u202e ', '2027-01-02']))).toBeNull();
    const p = unpackProfile(pack([1, 'x'.repeat(200), '2027-01-02', { '01': 5000, zz: 1 }, { witness: '<b>', fake: '2027-01-02' }, [-4, 1e9, 'a'], 7]))!;
    expect(p).toMatchObject({ trials: { '01': 100 }, badges: {}, streak: { current: 0, longest: 9999, total: 0 }, activity: {} });
    expect(p.name).toHaveLength(32);
  });

  it('drops hidden characters from names', () => {
    expect(cleanName(' A\u200b\u202eda \n  L ')).toBe('Ada L');
  });
});

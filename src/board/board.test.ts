import { describe, expect, it } from 'vitest';
import { addEntry, readResult, removeEntry, type BoardFile } from '../../tools/leaderboard/record.ts';
import { lamplighter } from '../trials/gate';
import { potionShop } from '../trials/potionShop';
import type { DebugTrial } from '../trials/types';
import { newProgress, type GameState } from '../game/state';
import { rankPlayers } from './board';
import { squash } from './codec';
import { entryLink, packSubmission, submissionFrom, unpackSubmission } from './submission';
import { verify } from './verify';

const lamp = lamplighter as DebugTrial;
const fixedFiles = (t: DebugTrial) => Object.fromEntries(t.bugs.map((b) => [b.file, b.fixedContent]));
const stateWith = (cleared: [DebugTrial, Record<string, string>][]): GameState => ({
  version: 1, activeTrial: null, sageSeen: {}, visits: 1,
  progress: Object.fromEntries(cleared.map(([t, files]) => [t.id, { ...newProgress({ ...t.files, ...files }), cleared: true }])),
});
const proof = { 'tests/mine.test.js': "const { createInventory } = require('../inventory');\ntest('no overselling', () => { const i = createInventory({ a: 1 }); try { i.take('a', 5); } catch {} expect(i.count('a')).toBe(1); });\n" };

describe('a leaderboard entry', () => {
  it('survives the trip through an issue, and the code is really run again', async () => {
    const sent = submissionFrom(stateWith([[potionShop, { ...fixedFiles(potionShop), ...proof }]]));
    expect(Object.keys(sent['potion-shop'])).not.toContain('shop.js');
    const got = await unpackSubmission(`Hello\n\`\`\`\n${await packSubmission(sent)}\n\`\`\``);
    expect(got).toEqual(sent);
    const result = await verify(got);
    expect(result['potion-shop']).toMatchObject({ fixed: 4, proven: 1, bugs: 4 });
    expect(readResult(JSON.stringify(result))).toEqual(result);
  });

  it('is turned away if the code does not clear', async () => {
    expect(await verify({ 'potion-shop': {} })).toEqual({});
    expect(await verify({ [lamp.id]: { 'lamps.js': 'while(' } })).toEqual({});
  });

  it('cannot replace the sealed tests, use odd paths, or be huge', async () => {
    const files = { 'tests/__sealed__.test.js': 'x', '../../evil.js': 'x', 'a.txt': 'x', 'ok.js': 'x', 'n.js': 5 };
    const got = await unpackSubmission(`devtrials:1:${await squash(JSON.stringify({ 'potion-shop': files, unknown: { 'a.js': 'x' } }))}`);
    expect(got).toEqual({ 'potion-shop': { 'ok.js': 'x' } });
    await expect(unpackSubmission(`devtrials:1:${await squash('0'.repeat(2_000_000))}`)).rejects.toThrow('Too big');
    await expect(unpackSubmission('hello')).rejects.toThrow();
  });

  it('fits in a link, or asks to be pasted', async () => {
    const small = await entryLink(stateWith([[potionShop, { ...fixedFiles(potionShop), ...proof }]]));
    expect(small.paste).toBeUndefined();
    const noise = Array.from({ length: 9000 }, (_, i) => ((i * 7919) % 99991).toString(36)).join(' ');
    const big = await entryLink(stateWith([[potionShop, { 'notes.js': `// ${noise}` }]]));
    expect(big.url.length).toBeLessThan(1000);
    expect(big.paste).toContain('devtrials:1:');
  });
});

describe('the board', () => {
  const empty: BoardFile = { version: 1, players: {} };
  const r = (score: number, proven = 1) => ({ 'potion-shop': { score, proven, fixed: 4, bugs: 4 } });

  it('keeps the best score, ranks by points, and ties share a place', () => {
    let b = addEntry(empty, '1', 'ana', r(80), '2027-01-01');
    b = addEntry(b, '1', 'ana', r(60), '2027-01-05');
    b = addEntry(b, '2', 'bo', r(80), '2027-01-02');
    b = addEntry(b, '3', 'cy', r(100), '2027-01-03');
    b = addEntry(b, '4', 'di', r(10), '2027-01-03');
    expect(rankPlayers(b).map((x) => [x.rank, x.login, x.points])).toEqual([[1, 'cy', 100], [2, 'ana', 80], [2, 'bo', 80], [4, 'di', 10]]);
    expect(rankPlayers(removeEntry(b, '3'))[0].login).toBe('ana');
  });

  it('refuses results and boards that make no sense', () => {
    expect(readResult('nope')).toEqual({});
    expect(readResult('{"potion-shop":{"score":9999,"proven":1,"fixed":1,"bugs":4},"<b>":{"score":1,"proven":0,"fixed":0,"bugs":1},"x-y":null}')).toEqual({});
    expect(rankPlayers({ players: { 1: { login: '<img>', trials: r(5) }, 2: { login: 'ok', trials: { made_up: { score: 100 } } } } })).toEqual([]);
    expect(() => rankPlayers({})).toThrow();
  });
});

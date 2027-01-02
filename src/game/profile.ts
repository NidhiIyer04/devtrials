/** Badges, and the profile a player can share. The whole profile lives inside its link. */
import { TRIALS } from '../trials';
import { fromBase64Url, toBase64Url } from '../board/codec';
import { activityGrid, computeStreak, dayKey, type GameState, type Streak, type TrialProgress } from './state';

export type BadgeId = 'gate' | 'witness' | 'sweep' | 'clean' | 'nohints' | 'waker' | 'lanterns';

export const BADGES: { id: BadgeId; name: string; how: string }[] = [
  { id: 'gate', name: 'Through the Gate', how: 'Cleared all three Gate trials' },
  { id: 'witness', name: 'First Witness', how: 'Proved a bug with a failing test' },
  { id: 'sweep', name: 'Nothing Escaped', how: 'Proved and fixed every bug in a trial with several' },
  { id: 'clean', name: 'Clean Hands', how: 'Cleared a code trial without ever breaking what worked' },
  { id: 'nohints', name: 'No Hints', how: 'Cleared a code trial without a single hint' },
  { id: 'waker', name: 'Mountain Waker', how: 'Made Sage erupt, then fixed it all the same' },
  { id: 'lanterns', name: 'Seven Lanterns', how: 'Practised seven days in a row' },
];

export const GATE_TRIALS = ['gate-locked', 'gate-lamplighter', 'gate-prediction'];

/** The badges this save deserves right now. Ones already earned are kept in `state.badges`. */
export function deservedBadges(state: GameState): BadgeId[] {
  const code: [TrialProgress, number][] = TRIALS.flatMap((t) => (t.kind === 'debug' && state.progress[t.id] ? [[state.progress[t.id], t.bugs.length] as [TrialProgress, number]] : []));
  const cleared = code.filter(([p]) => p.cleared);
  const won: Record<BadgeId, boolean> = {
    gate: GATE_TRIALS.every((id) => state.progress[id]?.cleared),
    witness: code.some(([p]) => p.proven.length > 0),
    sweep: cleared.some(([p, bugs]) => bugs > 1 && p.proven.length === bugs && p.fixed.length === bugs && p.regressions.length === 0),
    clean: cleared.some(([p]) => !p.regressionCount),
    nohints: cleared.some(([p]) => p.hintsUsed === 0),
    waker: cleared.some(([p]) => (p.regressionCount ?? 0) > 1 && p.regressions.length === 0),
    lanterns: computeStreak(state.activity).longest >= 7,
  };
  return BADGES.map((b) => b.id).filter((id) => won[id]);
}

export const rankTitle = (cleared: (id: string) => boolean) => (GATE_TRIALS.every(cleared) ? 'Apprentice' : 'Initiate');

export interface Profile {
  name: string;
  /** The day the link was made. A shared profile is a snapshot. */
  made: string;
  /** trial code → score */
  trials: Record<string, number>;
  /** badge → the day it was earned */
  badges: Partial<Record<BadgeId, string>>;
  streak: Streak;
  activity: Record<string, number>;
}

const WEEKS = 20;
export const MAX_NAME = 32;
/** Letters, numbers and ordinary punctuation. Hidden and direction-changing characters are dropped. */
const plain = (s: string) => s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim();
export const cleanName = (s: string) => [...plain(s)].slice(0, MAX_NAME).join('').trim();
const isDay = (x: unknown): x is string => typeof x === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x);

export function myProfile(state: GameState): Profile {
  const trials: Record<string, number> = {};
  for (const t of TRIALS) if (state.progress[t.id]?.cleared) trials[t.code] = state.progress[t.id].report?.score ?? 0;
  return { name: state.name ?? '', made: dayKey(), trials, badges: (state.badges ?? {}) as Profile['badges'], streak: computeStreak(state.activity), activity: state.activity ?? {} };
}

const level = (n: number) => (n > 8 ? 3 : n > 3 ? 2 : n ? 1 : 0);
const COUNT = [0, 1, 4, 9];

export function packProfile(p: Profile): string {
  const days = activityGrid(p.activity, WEEKS, new Date(`${p.made}T12:00:00`)).flat().map((d) => level(d.count)).join('');
  const data = [1, cleanName(p.name), p.made, p.trials, p.badges, [p.streak.current, p.streak.longest, p.streak.total], days.replace(/0+$/, '')];
  return toBase64Url(new TextEncoder().encode(JSON.stringify(data)));
}

/** Reads a shared link. It can hold anything, so every field is checked. Returns null if it makes no sense. */
export function unpackProfile(text: string): Profile | null {
  try {
    if (text.length > 4000) return null;
    const d = JSON.parse(new TextDecoder().decode(fromBase64Url(text))) as unknown[];
    if (!Array.isArray(d) || d[0] !== 1 || typeof d[1] !== 'string' || !isDay(d[2])) return null;
    const name = cleanName(d[1]);
    if (!name) return null;
    const whole = (x: unknown, max: number) => (Number.isInteger(x) && (x as number) >= 0 ? Math.min(x as number, max) : 0);
    const own = (o: unknown, k: string): unknown => (o && typeof o === 'object' && Object.hasOwn(o, k) ? (o as Record<string, unknown>)[k] : undefined);
    const trials: Profile['trials'] = {};
    for (const t of TRIALS) if (own(d[3], t.code) !== undefined) trials[t.code] = whole(own(d[3], t.code), 100);
    const badges: Profile['badges'] = {};
    for (const b of BADGES) {
      const day = own(d[4], b.id);
      if (isDay(day)) badges[b.id] = day;
    }
    const s = Array.isArray(d[5]) ? d[5] : [];
    const activity: Record<string, number> = {};
    const days = typeof d[6] === 'string' ? d[6] : '';
    activityGrid({}, WEEKS, new Date(`${d[2]}T12:00:00`))
      .flat()
      .forEach((c, i) => {
        const n = COUNT[Number(days[i])];
        if (n && !c.future) activity[c.key] = n;
      });
    const current = whole(s[0], 9999);
    return { name, made: d[2], trials, badges, streak: { current, longest: whole(s[1], 9999), total: whole(s[2], 9999), activeToday: current > 0 }, activity };
  } catch {
    return null;
  }
}

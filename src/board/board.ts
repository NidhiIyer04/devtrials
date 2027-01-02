/** The leaderboard as the game reads it: one public file, kept on its own branch of the repo. */
import { codeTrials } from './submission';
import type { Checked } from './verify';

export const BOARD_URL = 'https://raw.githubusercontent.com/NidhiIyer04/devtrials/leaderboard/leaderboard.json';

export interface BoardPlayer {
  login: string;
  trials: Record<string, Checked & { at: string }>;
}

export interface Row extends BoardPlayer {
  id: string;
  rank: number;
  points: number;
  proven: number;
  cleared: number;
}

const num = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(0, Math.round(x))) : 0);

/** Most points first. Equal points share a place, and whoever got there first is listed first. */
export function rankPlayers(data: unknown): Row[] {
  const players = (data as { players?: unknown } | null)?.players;
  if (!players || typeof players !== 'object') throw new Error('Not a leaderboard');
  const rows: Row[] = [];
  for (const [id, raw] of Object.entries(players as Record<string, Partial<BoardPlayer>>)) {
    if (typeof raw?.login !== 'string' || !/^[\w-]{1,60}(\[bot\])?$/.test(raw.login)) continue;
    const trials: BoardPlayer['trials'] = {};
    for (const t of codeTrials) {
      const r = raw.trials?.[t.id];
      if (r) trials[t.id] = { score: num(r.score, 100), proven: num(r.proven, t.bugs.length), fixed: num(r.fixed, t.bugs.length), bugs: t.bugs.length, at: String(r.at ?? '') };
    }
    const all = Object.values(trials);
    if (!all.length) continue;
    const sum = (f: (r: Checked) => number) => all.reduce((n, r) => n + f(r), 0);
    rows.push({ id, login: raw.login, trials, rank: 0, points: sum((r) => r.score), proven: sum((r) => r.proven), cleared: all.length });
  }
  const last = (r: Row) => Object.values(r.trials).map((t) => t.at).sort().pop() ?? '';
  rows.sort((a, b) => b.points - a.points || last(a).localeCompare(last(b)) || a.login.localeCompare(b.login));
  rows.forEach((r, i) => (r.rank = i && rows[i - 1].points === r.points ? rows[i - 1].rank : i + 1));
  return rows;
}

export async function fetchBoard(signal?: AbortSignal): Promise<Row[]> {
  const res = await fetch(BOARD_URL, { signal });
  // Before the first entry there is no file yet.
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return rankPlayers(await res.json());
}

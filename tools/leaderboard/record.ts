// Writes a checked entry to the leaderboard branch and answers the issue.
// It holds the key to the repo, so it never runs player code, and it has no dependencies:
// Node runs this file as it is. Everything in RESULT is treated as untrusted.
import type { Checked } from '../../src/board/verify.ts';

export interface BoardFile {
  version: 1;
  players: Record<string, { login: string; trials: Record<string, Checked & { at: string }> }>;
}

/** Keeps only what a real result can look like. */
export function readResult(text: string): Record<string, Checked> {
  const out: Record<string, Checked> = {};
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return out;
  }
  if (!raw || typeof raw !== 'object') return out;
  const fits = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
  for (const [id, r] of Object.entries(raw as Record<string, Checked | null>).slice(0, 80)) {
    if (!/^[a-z][a-z0-9-]{1,40}$/.test(id) || !r) continue;
    const { score, proven, fixed, bugs } = r;
    if (fits(score, 100) && fits(bugs, 50) && fits(proven, bugs) && fits(fixed, bugs)) out[id] = { score, proven, fixed, bugs };
  }
  return out;
}

/** Adds an entry. A player's best score for each trial is kept, with the day they first reached it. */
export function addEntry(board: BoardFile, id: string, login: string, result: Record<string, Checked>, at: string): BoardFile {
  const trials = { ...board.players[id]?.trials };
  for (const [t, r] of Object.entries(result)) if (!trials[t] || r.score > trials[t].score) trials[t] = { ...r, at };
  return { version: 1, players: { ...board.players, [id]: { login, trials } } };
}

export function removeEntry(board: BoardFile, id: string): BoardFile {
  return { version: 1, players: Object.fromEntries(Object.entries(board.players).filter(([k]) => k !== id)) };
}

const BRANCH = 'leaderboard';
const FILE = 'leaderboard.json';

async function main() {
  const env = (k: string) => {
    const v = process.env[k];
    if (!v) throw new Error(`${k} is missing`);
    return v;
  };
  const repo = env('GITHUB_REPOSITORY');
  const [issue, userId, login] = [env('ISSUE'), env('USER_ID'), env('USER_LOGIN')];
  const leaving = process.env.LEAVING === 'true';
  const api = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${env('GITHUB_API_URL')}/repos/${repo}/${path}`, {
      method,
      headers: { authorization: `Bearer ${env('GITHUB_TOKEN')}`, accept: 'application/vnd.github+json', 'user-agent': 'devtrials-leaderboard' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, ok: res.ok, data: (await res.json().catch(() => null)) as any };
  };
  const answer = async (text: string, done: boolean) => {
    const said = await api('POST', `issues/${issue}/comments`, { body: text });
    const closed = await api('PATCH', `issues/${issue}`, { state: 'closed', state_reason: done ? 'completed' : 'not_planned' });
    if (!said.ok || !closed.ok) throw new Error(`Could not answer the issue (${said.status}, ${closed.status})`);
  };

  const result = readResult(Buffer.from(process.env.RESULT ?? '', 'base64').toString('utf8'));
  if (!leaving && !Object.keys(result).length) {
    await answer('Nothing in this entry cleared when it was run again, so the leaderboard has not changed.\n\nIf you edited your code after shipping it, go back to the trial, run the tests, ship it again, and send a new entry.', false);
    return;
  }

  const change = (b: BoardFile) => (leaving ? removeEntry(b, userId) : addEntry(b, userId, login, result, new Date().toISOString()));
  await write(api, change, leaving ? 'Remove a player' : `Add ${login}`);

  const lines = Object.entries(result).map(([id, r]) => `- \`${id}\`: score ${r.score}, ${r.proven} of ${r.bugs} bugs proven, ${r.fixed} of ${r.bugs} fixed`);
  await answer(
    leaving ? 'Done. You are off the leaderboard.' : `Your code was run again and it holds up. You are on the leaderboard.\n\n${lines.join('\n')}\n\nIt can take five minutes to show in the game.`,
    true,
  );
}

type Api = (method: string, path: string, body?: unknown) => Promise<{ status: number; ok: boolean; data: any }>;

/** Two entries can arrive together, so a write that lost the race reads the board again and retries. */
async function write(api: Api, change: (b: BoardFile) => BoardFile, message: string) {
  for (let tries = 0; tries < 8; tries++) {
    const now = await api('GET', `contents/${FILE}?ref=${BRANCH}`);
    if (now.status === 404) {
      await firstBoard(api);
      continue;
    }
    if (!now.ok) throw new Error(`Could not read the leaderboard (${now.status})`);
    const board = JSON.parse(Buffer.from(now.data.content, 'base64').toString('utf8')) as BoardFile;
    const content = Buffer.from(`${JSON.stringify(change(board), null, 1)}\n`).toString('base64');
    const put = await api('PUT', `contents/${FILE}`, { message, content, sha: now.data.sha, branch: BRANCH });
    if (put.ok) return;
    if (put.status !== 409 && put.status !== 422) throw new Error(`Could not save the leaderboard (${put.status})`);
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 2500));
  }
  throw new Error('Could not save the leaderboard: too many entries at once');
}

/** The first entry ever makes the branch: a single commit that shares no history with main. */
async function firstBoard(api: Api) {
  const tree = await api('POST', 'git/trees', { tree: [{ path: FILE, mode: '100644', type: 'blob', content: '{"version":1,"players":{}}\n' }] });
  const commit = await api('POST', 'git/commits', { message: 'Start the leaderboard', tree: tree.data?.sha, parents: [] });
  const ref = await api('POST', 'git/refs', { ref: `refs/heads/${BRANCH}`, sha: commit.data?.sha });
  // 422: another entry made it first, which is fine.
  if (!ref.ok && ref.status !== 422) throw new Error(`Could not start the leaderboard (${ref.status})`);
}

if (process.env.GITHUB_ACTIONS && process.argv[1]?.endsWith('record.ts')) await main();

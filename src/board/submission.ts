/**
 * A leaderboard entry on its way to GitHub: the code a player changed in each cleared trial.
 * Only trials with code count, because only those can be run again and checked.
 */
import type { FileMap } from '../engine/types';
import type { GameState } from '../game/state';
import { TRIALS, type DebugTrial } from '../trials';
import { SEALED_PATH } from '../trials/types';
import { squash, unsquash } from './codec';

export const REPO = 'https://github.com/NidhiIyer04/devtrials';
export const ENTRY_TITLE = 'Leaderboard entry';
export const LEAVE_TITLE = 'Leave the leaderboard';
/** GitHub refuses longer links, so bigger entries are pasted by hand. */
const MAX_LINK = 7500;

export const codeTrials = TRIALS.filter((t): t is DebugTrial => t.kind === 'debug');

/** trial id → the files that differ from the ones the trial started with. */
export type Submission = Record<string, FileMap>;

export function submissionFrom(state: GameState): Submission {
  const out: Submission = {};
  for (const t of codeTrials) {
    const p = state.progress[t.id];
    if (!p?.cleared) continue;
    out[t.id] = Object.fromEntries(Object.entries(p.files).filter(([path, text]) => t.files[path] !== text));
  }
  return out;
}

export const packSubmission = async (s: Submission) => `devtrials:1:${await squash(JSON.stringify(s))}`;

/** Reads an entry out of an issue. Anything unexpected is refused: this text comes from strangers. */
export async function unpackSubmission(text: string): Promise<Submission> {
  const code = text.match(/devtrials:1:([\w-]+)/)?.[1];
  if (!code) throw new Error('No DevTrials code found');
  const raw: unknown = JSON.parse(await unsquash(code));
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Not a DevTrials entry');
  const out: Submission = {};
  for (const t of codeTrials) {
    const files = (raw as Record<string, unknown>)[t.id];
    if (!files || typeof files !== 'object') continue;
    const clean = Object.entries(files).filter(([path, body]) => /^(?!.*\.\.)[\w./-]{1,100}\.js$/.test(path) && path !== SEALED_PATH && typeof body === 'string');
    out[t.id] = Object.fromEntries(clean);
  }
  return out;
}

const issueLink = (title: string, body: string) => `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;

const entryBody = (code: string) =>
  `Press the green button below to send this. A check runs your code again, adds you to the leaderboard if it passes, and closes this issue. It takes about a minute.\n\nYour solution is packed into this line:\n\n\`\`\`\n${code}\n\`\`\``;

/** Where to send the player. `paste` is set when the entry is too long for a link. */
export async function entryLink(state: GameState): Promise<{ url: string; paste?: string }> {
  const body = entryBody(await packSubmission(submissionFrom(state)));
  const url = issueLink(ENTRY_TITLE, body);
  return url.length <= MAX_LINK ? { url } : { url: issueLink(ENTRY_TITLE, 'Delete this line and paste what DevTrials copied for you (Ctrl+V or Cmd+V).'), paste: body };
}

export const leaveLink = issueLink(LEAVE_TITLE, 'Press the green button below and your name is taken off the leaderboard.');

/** Runs a leaderboard entry through the same engine and the same scoring as the game. */
import { buildEvaluationJobs, grade, judge } from '../engine/evaluate';
import { runJobs } from '../engine/runtime';
import { codeTrials, type Submission } from './submission';

export interface Checked {
  score: number;
  proven: number;
  fixed: number;
  bugs: number;
}

/** Every trial in the entry that really clears. */
export async function verify(entry: Submission): Promise<Record<string, Checked>> {
  const out: Record<string, Checked> = {};
  for (const t of codeTrials) {
    if (!entry[t.id]) continue;
    const v = judge(t, await runJobs(buildEvaluationJobs(t, { ...t.files, ...entry[t.id] })));
    const g = grade(t, v);
    if (g.cleared) out[t.id] = { score: g.score, proven: v.proven.length, fixed: v.fixed.length, bugs: t.bugs.length };
  }
  return out;
}

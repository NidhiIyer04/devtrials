/** Where the player stands, worked out from their save. Shared by home, the map and the 75. */
import type { Game } from '../game/game';
import { TRIALS, findTrial, type TrialDef } from '../trials';
import type { NodeState } from './cards';
import { REALM, type RealmNode } from './realm';

export type TrialState = 'new' | 'progress' | 'shipped' | 'cleared';

export const TRIAL_LABEL: Record<TrialState, string> = { new: 'Unopened', progress: 'In progress', shipped: 'Shipped', cleared: 'Cleared' };

export function trialState(game: Game, t: TrialDef): TrialState {
  const p = game.state.progress[t.id];
  if (p?.cleared) return 'cleared';
  if (p?.report) return 'shipped';
  return p ? 'progress' : 'new';
}

export const nodeTrials = (n: RealmNode) => n.trials.map((c) => findTrial(c)).filter(Boolean) as TrialDef[];

export function nodeState(game: Game, n: RealmNode): NodeState {
  const all = nodeTrials(n);
  if (!all.length) return 'sealed';
  return all.every((t) => trialState(game, t) === 'cleared') ? 'cleared' : 'open';
}

/** The next trial worth opening: the first one not cleared yet. */
export const nextTrial = (game: Game) => TRIALS.find((t) => trialState(game, t) !== 'cleared');

/** The Circle the player is standing on. */
export function hereNode(game: Game): RealmNode {
  const next = nextTrial(game) ?? TRIALS[TRIALS.length - 1];
  return REALM.find((n) => n.trials.includes(next.code)) ?? REALM[0];
}

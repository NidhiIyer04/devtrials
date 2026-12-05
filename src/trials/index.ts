import { lamplighter, lockedGate, prediction } from './gate';
import { potionShop } from './potionShop';
import type { ComingSoon, TrialDef } from './types';

export const TRIALS: TrialDef[] = [lockedGate, lamplighter, prediction, potionShop];

export const COMING_SOON: ComingSoon[] = [
  { code: '02', title: 'The Clocktower', circle: 'Circle I · The Market District', skills: ['Time zones', 'Scheduling'] },
  { code: '03', title: 'The Scribe\'s Hall', circle: 'Circle I · The Market District', skills: ['Text encoding'] },
  { code: '04', title: 'The Lost & Found', circle: 'Circle I · The Market District', skills: ['Search', 'Caching'] },
  { code: '05', title: 'The Courier\'s Tally', circle: 'Circle I · The Market District', skills: ['Retries', 'Idempotency'] },
  { code: 'B1', title: 'The Haunted Ledger (Boss)', circle: 'Circle I · The Market District', skills: ['Heisenbugs'] },
];

export function findTrial(query: string): TrialDef | undefined {
  const q = query.trim().toLowerCase().replace(/^0+(?=\d)/, '');
  return TRIALS.find(
    (t) =>
      t.code.toLowerCase().replace(/^0+(?=\d)/, '') === q ||
      t.id === q ||
      t.label.toLowerCase() === q ||
      t.title.toLowerCase() === q,
  );
}

export * from './types';

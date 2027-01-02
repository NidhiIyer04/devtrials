import type { FileMap } from '../engine/types';
import type { SeenStore } from './sage';

export interface TimelineEvent {
  t: number; // ms since the trial started (active time)
  text: string;
}

export type BugStatus = 'fixed-proven' | 'fixed' | 'proven' | 'escaped';

export interface Report {
  trialId: string;
  cleared: boolean;
  shippedAt: number;
  elapsedMs: number;
  lines: string[];
  score: number;
  stats?: { label: string; value: string }[];
  signals?: { label: string; ratio: number; level: string }[];
  bugs?: { title: string; status: BugStatus; explanation: string }[];
  regressions?: string[];
  timeline?: TimelineEvent[];
}

export interface LastRun {
  flux: number;
  maxTestFlux: number;
  fluxBudget: number;
  aether: number;
  aetherBudget: number;
  passed: number;
  failed: number;
}

export interface TrialProgress {
  files: FileMap;
  elapsedMs: number;
  events: TimelineEvent[];
  focus: number;
  hintsUsed: number;
  commands: number;
  opened: Record<string, number>;
  proven: string[];
  /** bug id → name of the player's test that proved it */
  provenBy?: Record<string, string>;
  fixed: string[];
  regressions: string[];
  /** How many times a change has broken something that worked. Sage is counting. */
  regressionCount?: number;
  lastRun?: LastRun;
  /** Explore trials: passphrase parts noticed. Predict trials: whether a prediction was made. */
  predicted?: boolean;
  predictAttempts?: number;
  unlocked?: boolean;
  testsWritten: number;
  reproduced: number;
  failedRuns: number;
  report?: Report;
  cleared: boolean;
}

export interface GameState {
  version: 1;
  activeTrial: string | null;
  progress: Record<string, TrialProgress>;
  sageSeen: SeenStore;
  visits: number;
  /** Local date (YYYY-MM-DD) → practice actions that day (test runs, clears). */
  activity?: Record<string, number>;
  /** The name on the player's shared profile. */
  name?: string;
  /** badge → the day it was earned. Kept even if the trial is restarted. */
  badges?: Record<string, string>;
}

const STORAGE_KEY = 'devtrials:v1';
export const STARTING_FOCUS = 10;

export function newProgress(files: FileMap): TrialProgress {
  return {
    files: { ...files },
    elapsedMs: 0,
    events: [],
    focus: STARTING_FOCUS,
    hintsUsed: 0,
    commands: 0,
    opened: {},
    proven: [],
    fixed: [],
    regressions: [],
    testsWritten: 0,
    reproduced: 0,
    failedRuns: 0,
    cleared: false,
  };
}

function freshState(): GameState {
  return { version: 1, activeTrial: null, progress: {}, sageSeen: {}, visits: 0, activity: {} };
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as GameState;
    if (parsed.version !== 1) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

/** The save exactly as stored, for rescuing it when the game itself can't start. */
export function rawSave(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode). The game still works; progress just isn't kept.
  }
}

export function clearSavedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function exportState(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(json: string): GameState {
  const parsed = JSON.parse(json) as GameState;
  if (parsed.version !== 1 || typeof parsed.progress !== 'object') throw new Error('Not a DevTrials save file');
  return parsed;
}

// ───────────── streak ─────────────

/** Local calendar date, so a streak follows the player's own midnight. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export interface Streak {
  current: number;
  longest: number;
  total: number;
  activeToday: boolean;
}

/** Current streak counts back from today, or from yesterday if today has no practice yet (it isn't broken until midnight). */
export function computeStreak(activity: Record<string, number> = {}, today: Date = new Date()): Streak {
  const active = (d: Date) => (activity[dayKey(d)] ?? 0) > 0;
  const activeToday = active(today);
  let current = 0;
  let cursor = activeToday ? today : addDays(today, -1);
  while (active(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  const days = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of days) {
    run = prev && dayKey(addDays(new Date(`${prev}T12:00:00`), 1)) === k ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = k;
  }
  return { current, longest, total: days.length, activeToday };
}

/** The last `weeks` weeks as columns of 7 days (Sunday first), ending with the current week. */
export function activityGrid(activity: Record<string, number> = {}, weeks = 20, today: Date = new Date()): { key: string; count: number; future: boolean }[][] {
  const start = addDays(today, -today.getDay() - (weeks - 1) * 7);
  const cols: { key: string; count: number; future: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      const key = dayKey(date);
      col.push({ key, count: activity[key] ?? 0, future: date > today });
    }
    cols.push(col);
  }
  return cols;
}

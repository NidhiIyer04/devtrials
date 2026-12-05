import type { FileMap } from '../engine/types';

export type ObjectiveCheck =
  | 'read'
  | 'reproduce'
  | 'proven'
  | 'fixed'
  | 'shipped'
  | 'parts'
  | 'unlocked'
  | 'predicted'
  | 'ranScript';

export interface Objective {
  text: string;
  check: ObjectiveCheck;
}

export interface Hint {
  level: 'nudge' | 'direction' | 'concept';
  cost: number;
  text: string;
}

/** A hidden bug. The game never shows these to the player before they ship. */
export interface BugDef {
  id: string;
  title: string;
  /** The file this bug lives in, and its reference fix (the whole file, bug fixed). */
  file: string;
  fixedContent: string;
  /** Shown in the report after shipping. */
  explanation: string;
}

export interface Scenario {
  description: string;
  script: string;
}

export interface CommitDef {
  hash: string;
  date: string;
  message: string;
  diff: string;
}

interface TrialBase {
  id: string;
  /** Short code the player types: `start G1`, `start 01`. */
  code: string;
  label: string;
  title: string;
  circle: string;
  difficulty: string;
  skills: string[];
  minutes: number;
  /** Folder name shown in the prompt. */
  dir: string;
  brief: string[];
  objectives: Objective[];
  files: FileMap;
  hints: Hint[];
}

export interface DebugTrial extends TrialBase {
  kind: 'debug';
  bugs: BugDef[];
  /**
   * Sealed tests. Test names are tagged: "[bug:<id>] ..." checks one hidden bug is fixed
   * (never shown before shipping); "[regression] ..." checks existing behaviour still works
   * (names shown on every test run, code never shown).
   */
  sealedTests: string;
  /** Minimum bugs fixed (with zero regressions) to clear the trial. */
  clearAt: number;
  /** A clear also requires every fixed bug to be proven by a test. */
  requireProof?: boolean;
  logs?: string[];
  scenarios?: Record<string, Scenario>;
  inspect?: Record<string, Scenario>;
}

export interface ExploreTrial extends TrialBase {
  kind: 'explore';
  commits: CommitDef[];
  passphrase: string;
}

export interface PredictTrial extends TrialBase {
  kind: 'predict';
  scriptFile: string;
  expected: string[];
}

export type TrialDef = DebugTrial | ExploreTrial | PredictTrial;

export interface ComingSoon {
  code: string;
  title: string;
  circle: string;
  skills: string[];
}

export const SEALED_PATH = 'tests/__sealed__.test.js';

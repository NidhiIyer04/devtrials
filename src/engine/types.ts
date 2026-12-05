/** A virtual project: path (relative, forward slashes) → file contents. */
export type FileMap = Record<string, string>;

/** One unit of work for the code runtime. */
export interface Job {
  id: string;
  files: FileMap;
  /** Test files to execute (paths in `files`). */
  tests?: string[];
  /** Code to execute as an entry module at the project root (for `run` / `reproduce`). */
  script?: string;
  /** Maximum Flux (computational work) a single test or script may spend. */
  fluxBudget?: number;
  /** Maximum Aether (allocations) a single test or script may spend. */
  aetherBudget?: number;
}

export interface TestResult {
  file: string;
  name: string;
  passed: boolean;
  error?: string;
  flux: number;
}

export interface JobResult {
  id: string;
  tests: TestResult[];
  logs: string[];
  /** Error loading a test file or running the script. */
  errors: string[];
  flux: number;
  aether: number;
  fluxExceeded: boolean;
  aetherExceeded: boolean;
}

export interface RunOutcome {
  results: JobResult[];
  timedOut: boolean;
  crashed?: string;
}

export const DEFAULT_FLUX_BUDGET = 2_000_000;
export const DEFAULT_AETHER_BUDGET = 500_000;

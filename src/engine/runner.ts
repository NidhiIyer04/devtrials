import type { Job, RunOutcome } from './types';

/**
 * Runs jobs in a fresh Web Worker. If the worker doesn't answer in time (an infinite
 * loop that Flux didn't catch, an endless await, a runaway allocation), it is terminated.
 * The page is never blocked.
 */
export function runInWorker(jobs: Job[], timeoutMs = 4000 + jobs.length * 1500): Promise<RunOutcome> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ results: [], timedOut: true });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<{ results?: RunOutcome['results']; crashed?: string }>) => {
      clearTimeout(timer);
      worker.terminate();
      if (event.data.crashed) resolve({ results: [], timedOut: false, crashed: event.data.crashed });
      else resolve({ results: event.data.results ?? [], timedOut: false });
    };
    worker.onerror = (event) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ results: [], timedOut: false, crashed: event.message || 'it could not load, or it ran out of memory. If this keeps happening, reload the page.' });
    };
    worker.postMessage({ jobs });
  });
}

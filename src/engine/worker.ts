/// <reference lib="webworker" />
import { runJobs } from './runtime';
import type { Job } from './types';

// Player code runs here, off the page, so an infinite loop can never freeze the UI.
self.onmessage = async (event: MessageEvent<{ jobs: Job[] }>) => {
  try {
    const results = await runJobs(event.data.jobs);
    self.postMessage({ results });
  } catch (e) {
    self.postMessage({ crashed: e instanceof Error ? e.message : String(e) });
  }
};

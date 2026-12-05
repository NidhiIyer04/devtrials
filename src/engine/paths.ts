/** Lightweight path helpers shared by the UI and the runtime (no parser imports here). */
export function isTestFile(path: string): boolean {
  return path.endsWith('.test.js');
}

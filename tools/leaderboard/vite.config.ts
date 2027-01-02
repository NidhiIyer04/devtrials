// Bundles check.ts into one file, so the container needs Node and nothing else.
import { defineConfig } from 'vite';

export default defineConfig({
  build: { ssr: 'tools/leaderboard/check.ts', outDir: 'node_modules/.checker', emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'check.js' } } },
  ssr: { noExternal: true },
});

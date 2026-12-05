# DevTrials

**Not problems. Trials.**

DevTrials is an open-source engineering arena. Instead of solving isolated puzzles, you're dropped into a small, broken, unfamiliar codebase and have to work out what's wrong, the way real engineering works:

```
EXPLORE → INVESTIGATE → REPRODUCE → PROVE (write a failing test) → FIX → SHIP → DEBRIEF
```

Nobody tells you what's broken. A fix only counts once a test proves the bug, and hidden regression checks catch anything you break along the way. When you ship, you get an engineering report: bugs found, proven and fixed, regressions, change size, and a timeline of how you worked.

Your mentor is **Sage**, an ancient process (PID 1) who lives in the terminal, keeps a ledger of everything you do, roasts the bug (never you), and never gives you the answer.

## Play

Everything runs in your browser: your code, the tests and Sage. Nothing is sent to a server.

```
trials        list the trials
start G1      begin at the Gate
help          every command
```

### Trials in v0.1

| Code | Trial | Skills |
|---|---|---|
| G1 | The Locked Gate | Navigating a codebase, hidden files, git history |
| G2 | The Lamplighter | Prove a bug with a test, then fix it |
| G3 | The Prediction | Reading code like a machine |
| 01 | The Potion Shop | Four hidden bugs in a shop that's losing money |

## How it works

- **Real JavaScript.** Trials are plain CommonJS JavaScript with a Jest-style test API (`test`, `describe`, `expect`).
- **Runs in a Web Worker.** Player code runs off the page, so an infinite loop can never freeze the UI. A hard timeout terminates the worker if needed.
- **Flux and Aether.** Code is instrumented (with [acorn](https://github.com/acornjs/acorn) + [magic-string](https://github.com/Rich-Harris/magic-string)) to measure **Flux** (computational work: loop iterations and calls) and **Aether** (allocations). Both have budgets, which double as runaway-code guards.
- **Proof, not guesses.** A bug counts as *proven* when one of your tests fails on the original code and passes with only that bug fixed (using the trial's reference fix).
- **Saved locally.** Progress lives in your browser's storage. `export` downloads a save file; `import` loads one.

## Develop

Requires Node.js 20+.

```bash
npm install
npm run dev       # play locally
npm test          # engine + trial-design tests
npm run build     # production build in dist/
```

### Project layout

```
src/
  engine/      runtime (module loader, test API, Flux/Aether), instrumentation, worker, evaluation
  trials/      trial content: code, hidden bugs, reference fixes, sealed tests
  game/        commands, Sage, progress and saving
  ui/          terminal, side panel, editor
docs/          game design
```

### Writing a trial

A debug trial is data (see `src/trials/potionShop.ts`):

- `files`: the broken codebase the player sees
- `bugs`: each hidden bug, with its file and a reference fix (the whole fixed file)
- `sealedTests`: tests tagged `[bug:<id>]` (checks a bug is fixed, never shown before shipping) and `[regression]` (existing behaviour; names shown, code hidden)
- `logs`, `scenarios` (for `reproduce`) and `inspect` views

`src/trials/trials.test.ts` checks every trial automatically: each bug really exists, each reference fix fixes exactly its own bug, all fixes together clear the trial, and nothing regresses.

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. Enable it once under **Settings → Pages → Source: GitHub Actions**.

## Roadmap

See [docs/gameplay-design.md](docs/gameplay-design.md): 12 Circles (debugging, testing, refactoring, algorithms, machine coding, performance, concurrency, databases, security, working with AI, system design, incidents), the Grand Trial interview loop, Python support, mobile Daily Rites and multiplayer.

## License

The code is licensed under the [GNU AGPL v3](LICENSE).

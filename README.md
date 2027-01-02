# DevTrials

**Broken code. Hidden bugs. Prove every one.**

**[Play it in your browser →](https://nidhiiyer04.github.io/devtrials/)** or [watch how it works](https://nidhiiyer04.github.io/devtrials/how/) in under two minutes.

![DevTrials: Sage, a mountain in a red hat, whose beard is the road through the trials](docs/screenshots/home.jpg)

DevTrials is an open-source engineering arena. Instead of solving isolated puzzles, you're dropped into a small, broken, unfamiliar codebase and have to work out what's wrong, the way real engineering works:

```
EXPLORE → INVESTIGATE → REPRODUCE → PROVE (write a failing test) → FIX → SHIP → DEBRIEF
```

Nobody tells you what's broken. A fix only counts once a test proves the bug, and hidden regression checks catch anything you break along the way. When you ship, you get an engineering report: bugs found, proven and fixed, regressions, change size, and a timeline of how you worked.

Your mentor is **Sage**, a mountain with a red hat and a very long beard. You climb the beard. Sage teases, never gives you the answer, and has a temper: break something that worked and steam comes out; break it twice and the mountain erupts. The anger is always aimed at the bug, never at you, and if you're stuck Sage turns gentle.

Every Circle of the Realm is a tarot card on the way up. Proving a bug turns the night to moonlight and a hidden card face-up. Practising on a day lights a lantern on your streak.

![Sage erupting after a second regression](docs/screenshots/eruption.jpg)

## The DevTrials 75

A curated list of 75 trials across 16 topics that modern interviews ask for: git, debugging, testing, algorithms, machine coding, concurrency, performance, SQL, web and APIs, security, system design, working with AI, AI systems, puzzles, production, and customers. **Four can be played today**; the rest are planned, and the game says so. The reasoning is in [docs/interview-coverage.md](docs/interview-coverage.md).

![Proving a bug: a card turns over and names the test that proved it](docs/screenshots/proof.jpg)

## Who made it

Designed and directed by **Nidhi Iyer**, built with AI pair-programming. The idea, the game design, the mentor, the look and every product call are hers; [docs/decisions.md](docs/decisions.md) records those decisions, including the directions she rejected and why.

## Play

Everything runs in your browser: your code, the tests and Sage. Nothing is sent to a server unless you choose to enter the leaderboard.

**Profile.** Add a name and share a link to your badges, scores and streak, or download them as a picture. The profile is stored inside the link itself, so there is no account.

**Leaderboard.** Enter with a GitHub account. Your solution is sent as an issue on this repo, where GitHub Actions runs it again and adds your score if it clears. Your GitHub name and code are public.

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
npm run test:e2e  # browser smoke tests on the production build (uses your installed Chrome)
npm run og        # redraw the link preview image, public/og.jpg
npm run build:checker  # bundle the program that checks leaderboard entries
npm run film      # remake the film at /how/ (needs ffmpeg, takes about 3 minutes)
```

### Project layout

```
src/
  engine/      runtime (module loader, test API, Flux/Aether), instrumentation, worker, evaluation
  trials/      trial content: code, hidden bugs, reference fixes, sealed tests
  game/        commands, Sage, progress, streak and saving
  ui/          title, Realm map, the 75, trial workspace, the big moments, and the drawn world (`drawings.ts`)
public/art/    card art (1909 Rider–Waite–Smith, public domain) in the game's colours
e2e/           browser smoke tests
docs/          game design, design decisions, art style guide
```

### Writing a trial

A debug trial is data (see `src/trials/potionShop.ts`):

- `files`: the broken codebase the player sees
- `bugs`: each hidden bug, with its file and a reference fix (the whole fixed file)
- `sealedTests`: tests tagged `[bug:<id>]` (checks a bug is fixed, never shown before shipping) and `[regression]` (existing behaviour; names shown, code hidden)
- `logs`, `scenarios` (for `reproduce`) and `inspect` views

`src/trials/trials.test.ts` checks every trial automatically: each bug really exists, each reference fix fixes exactly its own bug, all fixes together clear the trial, and nothing regresses.

## Deploying

`.github/workflows/deploy.yml` runs the unit tests, the build and the browser smoke tests on every pull request and every push to `main`. On `main`, the build that passed is then published to GitHub Pages. Enable it once under **Settings → Pages → Source: GitHub Actions**.

## Roadmap

See [docs/gameplay-design.md](docs/gameplay-design.md): 12 Circles (debugging, testing, refactoring, algorithms, machine coding, performance, concurrency, databases, security, working with AI, system design, incidents), the Grand Trial interview loop, Python support, mobile Daily Rites and multiplayer.

## License

The code is licensed under the [GNU AGPL v3](LICENSE). Card art: Rider–Waite–Smith tarot (1909), illustrated by Pamela Colman Smith, public domain, via Wikimedia Commons.

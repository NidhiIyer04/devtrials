# Interview coverage: how DevTrials replaces the LeetCode grind

*Draft, 2 January 2027. Extends [gameplay-design.md](gameplay-design.md). Nothing here is built yet unless it says so. Screens for these rounds are on the DevTrials design board.*

## The goal

LeetCode trains one round: a small, isolated problem with a known answer. Interviews now also test reading unfamiliar code, directing an AI, designing systems, building under changing requirements, and handling a vague customer problem. DevTrials should train **every round a modern loop can contain**, by doing the work instead of reading about it.

One promise separates it from a question bank: **every round is graded by something that runs**, and where a machine can't grade fairly, the game says so.

## Coverage

| Interview round | Where it lives | Status |
|---|---|---|
| Debugging an unfamiliar codebase | I Market, VII Mirror Halls | **Playable** (Potion Shop); rest designed |
| Testing and code quality | II Proving Grounds, III Old Library | Designed |
| Git | The Gate, IX Watchtower, X Hall of Familiars | **Playable** (The Locked Gate); rest in the 75 |
| Algorithms and data structures | IV Archive | Designed |
| Web and APIs | V Forge | New for the 75 |
| Machine coding / low-level design | V Forge | Designed |
| Performance | VI Furnace | Designed |
| SQL and data | VIII Vault | Designed |
| Security | IX Watchtower | Designed |
| Coding *with* an AI, reviewing AI code, prompting | X Hall of Familiars | Designed, extended below |
| System design | XI Observatory | Designed |
| Incidents and production | XII Night Watch | Designed |
| Behavioural | Grand Trial, from your own Ledger | Designed |
| **Building AI systems: RAG, evals, agents, ML** | **New: The Laboratory** | Proposed |
| **Puzzles, probability, estimation** | **New: The Riddle Bridge** | Proposed |
| **Decomposition and customer rounds (FDE)** | **New: The Embassy** | Proposed |

The three new Circles take unused tarot cards: **Strength** for the Laboratory (calm hands on a powerful animal), **The Hanged Man** for the Riddle Bridge (the same world seen from another angle), and **The Hierophant** for the Embassy (the one who translates between two worlds).

## The DevTrials 75

The front door to all of this is one curated list, in the spirit of LeetCode 75: **75 trials across 16 topics**. The Realm map is for exploring; the 75 is for someone with an interview coming. Every trial lives in both places, and clearing it in one clears it in the other.

- **The names keep the mystery, the list doesn't.** A trial's skill is printed under its name here, because someone preparing needs to know what they are practising. Inside the trial, the brief still describes only symptoms.
- **Filters** show the trials that matter for one interview loop.
- **Order is a suggestion.** Git comes first because every other trial happens in a repository.

Today: **4 playable, 41 already designed** in gameplay-design.md, **12 proposed** in this document, and **18 new** ones that so far have only a name and a skill.

75 trials can't teach everything. They give one good trial to every major skill, and the Circles hold the extra practice. Left out on purpose for now: mobile development, embedded systems, and training large models.

### Git (6)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 1 | The Locked Gate | Reading history: log and show | Playable |
| 2 | The Tangled Merge | Merge conflicts | New for the 75 |
| 3 | The Wrong Branch | Cherry-pick and reset | New for the 75 |
| 4 | The Lost Commit | Recovery with reflog | New for the 75 |
| 5 | The Rune in the History | Removing a leaked secret | Designed |
| 6 | The Night the Familiar Worked Alone | Bisect and revert | Designed |

### Debugging (6)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 7 | The Lamplighter | Off-by-one, prove then fix | Playable |
| 8 | The Prediction | Tracing code in your head | Playable |
| 9 | The Potion Shop | Several bugs, one codebase | Playable |
| 10 | The Clocktower | Dates and time zones | Designed |
| 11 | The Courier's Tally | Retries and idempotency | Designed |
| 12 | The Haunted Ledger | A bug that hides when watched | Designed |

### Testing and clean code (6)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 13 | The Untested Bridge | Characterisation tests | Designed |
| 14 | The Liar's Suite | Tests that prove nothing | Designed |
| 15 | The Flaky Familiar | Flaky tests | Designed |
| 16 | The Mutant Horde | Mutation testing | Designed |
| 17 | The Nine-Hundred-Line Scroll | Safe refactoring | Designed |
| 18 | The Tangled Vines | Circular dependencies | Designed |

### Algorithms (14)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 19 | The Spell Registry | Hash maps | Designed |
| 20 | The Mirrored Runes | Two pointers | New for the 75 |
| 21 | The Merchant's Window | Sliding window | Designed |
| 22 | The Patient Ferryman | Binary search on the answer | New for the 75 |
| 23 | The Unclosed Spell | Stacks | New for the 75 |
| 24 | The Lantern Chain | Linked lists | New for the 75 |
| 25 | The Festival Calendar | Intervals | New for the 75 |
| 26 | The Ten Strongest | Heaps | New for the 75 |
| 27 | The Royal Bloodline | Trees and recursion | New for the 75 |
| 28 | The Flooded Tunnels | Grids, BFS and DFS | New for the 75 |
| 29 | The Courier's Route | Shortest paths | Designed |
| 30 | The Recipe Order | Topological sort | Designed |
| 31 | Every Key on the Ring | Backtracking | New for the 75 |
| 32 | The Thief's Satchel | Dynamic programming | New for the 75 |

### Machine coding (4)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 33 | The Stables | Parking lot | Designed |
| 34 | The Tavern Tab | Splitwise | Designed |
| 35 | The City Gate | Rate limiter | Designed |
| 36 | The Forgetful Cache | LRU cache | Designed |

### Concurrency (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 37 | The Vanishing Inventory | Race conditions | Designed |
| 38 | The Bridge of Two Carts | Deadlock | Designed |
| 39 | The Bell That Rings Twice | At-least-once messages | Designed |

### Performance (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 40 | The Feast of Many Courses | N+1 queries | Designed |
| 41 | The Bottomless Well | Memory leaks | Designed |
| 42 | The Cache That Lies | Cache invalidation | Designed |

### SQL and data (4)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 43 | The Guild Report | Joins and grouping | New for the 75 |
| 44 | The Running Tally | Window functions | New for the 75 |
| 45 | The Slow Ledger | Indexes and EXPLAIN | Designed |
| 46 | The Midnight Migration | Zero-downtime schema change | Designed |

### Web and APIs (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 47 | The Lost Address | DNS, TLS and HTTP | New for the 75 |
| 48 | The Ambassador's Contract | API design and versioning | New for the 75 |
| 49 | The Flickering Window | Front-end state and async | New for the 75 |

### Security (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 50 | Words at the Gate | SQL injection | Designed |
| 51 | The Neighbour's Vault | Missing permission checks | Designed |
| 52 | The Poisoned Scroll | Cross-site scripting | Designed |

### System design (5)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 53 | Portal Keys | URL shortener | Designed |
| 54 | The Royal Notice Board | News feed | Designed |
| 55 | The Raven Post | Chat system | Designed |
| 56 | The Kingdom's Ledger | Payments | Designed |
| 57 | Design Under Fire | Surviving a region outage | Designed |

### Working with AI (4)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 58 | Speak Precisely | Prompting and specs | Designed |
| 59 | The Overconfident Familiar | Reviewing AI code | Designed |
| 60 | The Silent Fix | Catching AI shortcuts | Designed |
| 61 | The Shared Workbench | AI-assisted coding round | Proposed (new Circle or trial) |

### AI systems and ML (5)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 62 | The Librarian's Wrong Answer | RAG and retrieval | Proposed (new Circle or trial) |
| 63 | The Generous Judge | Evals | Proposed (new Circle or trial) |
| 64 | The Familiar with Too Many Keys | Agents and prompt injection | Proposed (new Circle or trial) |
| 65 | The Perfect Prophet | Data leakage | Proposed (new Circle or trial) |
| 66 | The Rare Curse | Precision, recall, imbalance | Proposed (new Circle or trial) |

### Puzzles (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 67 | Nine Coins | Information and worst cases | Proposed (new Circle or trial) |
| 68 | The Falling Lanterns | Optimal strategy | Proposed (new Circle or trial) |
| 69 | Three Doors | Conditional probability | Proposed (new Circle or trial) |

### Production and cloud (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 70 | The 3 A.M. Page | Incident response | Designed |
| 71 | The Bad Deploy | Feature flags and rollback | Designed |
| 72 | It Works on Your Mountain | Containers and deployment | Proposed (new Circle or trial) |

### Customers and stories (3)

| # | Trial | What it teaches | Status |
|---|---|---|---|
| 73 | The Guildmaster Wants Magic | Decomposing a vague request | Proposed (new Circle or trial) |
| 74 | Telling Them No | Hard conversations | Proposed (new Circle or trial) |
| 75 | Your Own Ledger | Behavioural answers | Designed |

### The git trials

The Locked Gate plays back a fixed list of commits. The others need real branches, merges and history. A JavaScript git library that runs in the browser (isomorphic-git is the obvious candidate) may cover part of this. Check that it supports merge conflicts, cherry-pick, reflog and bisect before relying on it, and simulate what it lacks.

**The Tangled Merge**, as drawn: one branch made delivery free from 50 silver, the other made rush delivery cost 4. Keeping either side, or both blocks of lines, breaks a rule. The commit history says which rule wins for a rush order of 60 silver. Hidden tests come from both branches.

## How each round is graded

| Round | What runs in the browser | What is scored | What can't be graded automatically |
|---|---|---|---|
| Debugging | The player's tests against the broken code and each single-bug fix | Bugs proven and fixed, regressions | — |
| Git | The final history and files, checked against both branches' tests | Nothing lost, every test passes, history is what was asked for | Quality of commit messages |
| Algorithms | The solution at 1,000, 10,000 and 100,000 items; Flux is fitted to a growth curve | Correctness, growth, Flux budget | The spoken explanation |
| Machine coding | Hidden acceptance tests, released again with each twist | Features working, **change cost** per twist (lines and files touched) | Taste in naming and structure |
| System design | A simulation with a virtual clock: queues, caches, replicas, failures | Requests served, slowest 1%, data lost, cost | Quality of the trade-off argument |
| Prompting | Recorded model outputs for every combination of spec clauses, run through real tests | Cases passed, and how stable the result is across repeats | Free-form prompts (needs a live model) |
| RAG and evals | Real search over stored embeddings; recorded answers | Was the right passage found, is the answer correct, is it supported | — |
| ML | Small models trained for real in a worker | Held-out score, and whether the player found the leak or imbalance | — |
| Puzzles | An opponent that always picks the worst case for the player | Solved within the best possible number of moves | — |
| Customer | A scripted customer with hidden facts | Facts uncovered, scope chosen, success measure | Tone and warmth |

**For the last column** the game shows a model answer and a checklist, and the player marks their own. With their own API key, Sage can discuss the answer. The report always labels a score as *measured* or *self-marked*. A fake grade would be worse than none.

## The new Circles

### The Laboratory: building AI systems
No API key needed. Model outputs are recorded once while a trial is written, then shipped as data.

1. **The Librarian's Wrong Answer** (RAG). Every answer is supported by its source, and about a third of the time it's wrong. *Really:* the splitter cuts a rule in half, so search finds the wrong passage. Trains separating search failures from answer failures.
2. **The Generous Judge** (evals). An AI judge passes 94% of answers; the customers disagree. *Really:* the judge prefers long answers. Players label a sample, measure agreement, and fix the rubric.
3. **The Familiar with Too Many Keys** (agents). An agent loops, overspends, and obeys an instruction hidden in a document it read. Trains stop conditions, budgets, least privilege and prompt injection.
4. **The Perfect Prophet** (ML). A model predicts late deliveries with 99% accuracy. *Really:* a column filled in *after* delivery leaks the answer.
5. **The Rare Curse** (ML). 99% accurate and it has never caught a curse. Trains class imbalance, precision, recall and thresholds.
- **Boss: The Oracle's First Day.** Ship an assistant under a cost limit, a speed limit and an eval gate. Then the documents change.

### The Riddle Bridge: puzzles
1. **Nine Coins.** One is heavier. Sage decides which one *after* each weighing, so luck can't help.
2. **The Falling Lanterns.** Two lanterns, a hundred floors, fewest drops.
3. **Four Travellers, One Torch.** Cross the bridge in the least time.
4. **Three Doors.** Play it once, then run it 10,000 times and explain the gap.
5. **Candles of the Realm.** Estimate; the score is how well each assumption holds, not the final number.
- **Boss: The Troll's Code.** A code-breaking game against an opponent that never commits.

### The Embassy: decomposition and customers
1. **The Guildmaster Wants Magic.** "An AI that answers all our letters." Six questions, then a plan. *Really:* most letters ask where a parcel is, which needs a lookup, not an AI.
2. **The Data Isn't What They Said.** The promised clean export has three date formats and duplicate customers.
3. **It Works on Your Mountain.** Deploy into a customer's locked-down environment with no internet.
4. **Telling Them No.** The customer wants a feature that will hurt them. Say so, with evidence, and offer something better.
- **Boss: Launch Week.** Discovery, build, a failing demo, and a stakeholder who changed their mind.

## Hall of Familiars: one addition

**The Shared Workbench** copies the AI-assisted coding round: an unfamiliar multi-file codebase, an assistant that is helpful and sometimes wrong, and a clock. It scores what the player checked before accepting a suggestion.

## Keeping it technically honest

A wrong lesson does more harm than a missing one, so each trial must pass these before it ships:

1. **The reference solution passes, and every known wrong solution fails.** CI already checks the current trials in this spirit; extend it to each new type.
2. **Every number shown is computed.** Simulated latency, cost and load come from the simulation, with its assumptions listed.
3. **Every concept names its source**: documentation, a paper or a standard, linked from the report.
4. **Three tiers from one trial.** Initiate finds it, Adept explains it, Master defends it against follow-up questions.
5. **Someone who works in the field reviews it** before its card is unsealed.

## Interview loops

The player picks a target, and the game builds a path and a readiness score from rounds already played.

| Loop | Rounds |
|---|---|
| Forward Deployed Engineer | Customer decomposition, practical coding, debugging, system design, AI systems, behavioural |
| AI Engineer | Practical coding, AI fundamentals, RAG and evals, AI system design, behavioural |
| Software Engineer | Algorithms, AI-assisted coding, system design, behavioural |
| SDE, machine-coding style | Algorithms, machine coding, low-level design, system design, behavioural |

Loops differ by company and change often. These are starting templates, not claims about any one company.

## Build order: one excellent trial per round

The old order fills one Circle at a time. For a portfolio, and for players with an interview next month, breadth matters sooner. Build **one** trial for each round type, and the engine behind it, before adding second ones.

| Step | Trial | New engine work |
|---|---|---|
| 1 | Redesign on the existing four trials | None |
| 2 | The Stables (machine coding) | Twists, change cost |
| 3 | The Tangled Merge (git) | Branches, merges and conflicts in the browser |
| 4 | The Librarian's Wrong Answer (RAG and evals) | Recorded outputs, search, eval table |
| 5 | Portal Keys (system design) | The simulator, the largest single piece |
| 6 | The Guildmaster Wants Magic (customer) | Scripted conversations |
| 7 | Speak Precisely (prompting) | Reuses step 4 |
| 8 | The Spell Registry (algorithms) | Growth curves, on top of Flux |
| 9 | Nine Coins (puzzles) | The worst-case opponent |
| 10 | The 75 page, interview loops and readiness | Uses all of the above |

Python is the other large decision: AI and data rounds are usually in Python, and running it in the browser adds a one-time download of several megabytes. Start step 4 in JavaScript, and add Python before the ML trials.

## What we don't know

- Public detail on AI-assisted and FDE rounds comes mostly from preparation sites and candidate reports, not from the companies. Check it again before writing each trial.
- Nobody outside the project has played these formats. Test each step with a few real candidates before building the next.

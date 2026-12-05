# DevTrials: Gameplay & Level Design

*Version 0.1, 5 December 2026. This builds on the DevTrials vision doc: the engineering escape room.*

---

## 0. The design rules

Every trial, level and feature below has to pass these five rules:

1. **Discover, don't receive.** The brief describes symptoms, never causes.
2. **Prove it.** A finding only counts once a test reproduces it.
3. **Fixes have consequences.** Hidden regression tests are always watching.
4. **Judgment over output.** We score *how* you engineered, not only whether it passes.
5. **Professional first, fantasy second.** The world is flavour. The engineering is real.

---

## 1. The mentor: Sage

Shifu is replaced by an original character: **Sage**.

### Who Sage is

**Sage** is an ancient presence that lives inside the DevTrials terminal and oversees every trial.

- **Sage has no gender.** Refer to Sage by name, or as *they/them*. Never *he* or *she*, in the writing, the UI or the mentor's prompt.
- Sage runs as the `sage` daemon (a background process).
- Sage's PID (process ID) is **1**, the first process on the system. *"I was running before your first commit."*
- Sage keeps **The Ledger**: a record of every command you ran, every test you broke and every shortcut you tried.
- Sage has watched thousands of developers attempt the trials, has seen every mistake at least twice, and still roots for every one of them.

Sage isn't an animal, a kung-fu master or a wizard, and has no body, face or species. Sage is a voice in the terminal: witty, warm underneath, and always on your side. Think of the funniest senior engineer you've worked with, who roasts the bug, never you.

### How Sage differs from Shifu

| Shifu (avoid) | Sage (ours) |
|---|---|
| Martial-arts master, red panda, male | A process: no body, species or gender |
| Teacher of a chosen hero | Watches over everyone, impartially |
| Wisdom and kung-fu proverbs | Witty, terminal and developer humour |
| Trains you | **Tests** you and records the results in the Ledger |

### Sage's humour: funny, never demoralising

Sage is sarcastic the way a good friend is: the joke makes you grin and keep going, not close the tab. Five rules:

1. **Roast the bug, never the person.** "This function has trust issues" ✅. "You don't understand functions" ❌.
2. **Every joke carries momentum.** A line ends with a nudge, a next step or a bit of credit, never only a put-down.
3. **Sage reads the room.** After repeated failures, or a long stretch with no progress, Sage drops the sarcasm and gets warmer: *"Okay. Deep breath. Bugs this sneaky have fooled people with twenty years' experience. Let's go back to what we know is true."*
4. **Never mock not knowing something.** Beginners are expected to not know things. Mistakes are fair game for jokes; ignorance isn't.
5. **Sage is the butt of their own jokes too.** Sage's own age, uptime and dramatic flair are always available as punchlines.

### Voice examples

| Moment | Sage says |
|---|---|
| You ask for the answer | "Nice try. If I told you, the Ledger would call it cheating and I'd have to report myself. Try poking the checkout with two customers at once." |
| Inventory goes negative | "The shop just sold minus three potions. Bold business model. Let's find out who approved it." |
| You run tests before reading code | "Running the tests first. A classic. Now we know *that* it's broken. The code knows *why*." |
| You fix a symptom | "The alarm is quiet. Lovely. Is the fire, though? Run the hidden scenario and see." |
| A regression appears | "You fixed one thing and broke another. Congratulations, you're officially a software engineer. Check `concurrent_purchase`." |
| Idle for 4 minutes | "Still here? I've been running for 41 years, I can wait. But the clock is younger and less patient. What does the log say?" |
| Code pasted from AI | "Your familiar wrote that. Fun game: explain line 12 to me like I'm a very old daemon." |
| You delete a failing test | "Deleting the witness. Bold. The crime is still there, though, and now nobody can testify." |
| First bug found | "There it is! One down. The Ledger has written your name in slightly bigger letters." |
| You succeed | "Shipped. I'd clap, but I'm a process. Imagine a very enthusiastic log line." |
| Perfect run | "…Flawless. I'm logging this at level `WOW`, which I just invented." |

### Something new to say every time

Sage must never feel like a recording. Variety comes from five layers, cheapest first:

| Layer | How it works | Running cost |
|---|---|---|
| **1. Line bank** | Every game event (first bug, regression, idle, success…) has **30+ hand-written and curated lines**. An LLM drafts thousands *once*, while developing; a person keeps the good ones. They ship as a data file. | **Free** |
| **2. No-repeat memory** | The game remembers which lines you've heard (in the browser) and never repeats one until the event's whole bank is used. | Free |
| **3. Context slots** | Lines have blanks filled from the live trial: *"`checkout.js` again? That's visit number {4}. It's starting to recognise you."* The same line reads differently every time. | Free |
| **4. Callbacks** | Sage remembers your history from the Ledger: *"You forgot the null check again. It's becoming a tradition. A sweet one. Let's end it."* | Free |
| **5. Live AI (optional)** | Free-form `ask sage` conversations use an LLM, following the five humour rules in the prompt. Players can plug in **their own API key**, or run a local model. Without either, Sage falls back to layers 1–4. | Zero by default |

Layers 1–4 already give practically endless variety at no cost, which suits the hosting plan (§13).

### Sage's rules (enforced in Sage's prompt and by code)

- **Never** names the faulty line, never writes code, never lists the bugs.
- **Can** point to *behaviour* ("look at what happens when two customers arrive at once"), question assumptions, react to test results, and comment on your process using the Ledger.
- **Hints are a currency** (see §6). Sage gives them with great theatrical reluctance, and they cost you a little.
- **Post-trial debrief:** Sage reads your session timeline and comments on *how* you worked: "You found the bug at 06:10 but wrote the test at 14:30. Prove first, fix second."

### Interface
```
> talk sage
[sage · pid 1]
"You have opened checkout.js four times.
 Reading it would be the natural fifth step."
```

---

## 2. The world: the Realm

The fantasy layer is **thin and grounded**. It's flavour text, not cartoons.

**The Realm** is a medieval-fantasy kingdom whose shops, guilds, banks and couriers all run on software, and the software is failing. You are a **Trialist**: an engineer who enters the Order of Trials and is sent to fix the Realm's systems. Every client is a business, and every broken system is a trial.

This framing matters for three reasons:
- **Every trial has a believable business story**: lost gold, angry customers, a 3am outage. That's exactly what real engineering work looks like.
- **Domain variety comes for free**: shops (e-commerce), banks (payments), couriers (messaging), libraries (search), the city gate (rate limiting and auth), the observatory (scale).
- **The fantasy names hide what's going on**, so a "courier guild delivering letters twice" doesn't announce "idempotency bug". Players have to recognise the real pattern themselves, which is the skill.

> On the original Harry Potter spell-name ideas (Revelio, Reparo and so on): those words were coined for Harry Potter, so don't use them as brand or command names. The in-game commands use plain verbs instead: `inspect`, `reproduce`, `trace`, `ward`.

---

## 3. The core loop

Each trial follows the loop from the vision doc, with scoring attached to every step:

```
ENTER → EXPLORE → INVESTIGATE → REPRODUCE → PROVE (test) → FIX → VERIFY → SHIP → DEBRIEF
```

| Phase | What the player does | What the game measures |
|---|---|---|
| Explore | `ls`, `read`, `inspect`, `logs`, `trace` | Was exploration targeted or random? |
| Investigate | Forms hypotheses; `reproduce order 1042` | Time to the first correct hypothesis |
| Prove | Writes a failing test | **A finding only counts once a test proves it** |
| Fix | `edit` files | Size of the change; root cause vs symptom |
| Verify | `run tests` (visible + hidden regression suite) | Regressions introduced |
| Ship | `ship` | Final correctness, code quality |
| Debrief | Report + Sage's review + timeline | Engineering signals (§9) |

**Finding counter:** the trial shows `Findings: 2/?`. The total number of bugs stays hidden until you ship, at which point it reveals `2/4`. Not knowing when you're done is a real engineering feeling, and it's what makes the trial feel like a scavenger hunt.

---

## 4. Progression structure

### 4.1 Ranks (overall level)

| Rank | Unlocked by | Meaning |
|---|---|---|
| **Initiate** | Starting | Learning the terminal and the Realm |
| **Apprentice** | Clearing the Gate (Circle 0) | Can debug small systems |
| **Journeyman** | 3 Circle Seals | Can work independently on a codebase |
| **Artisan** | 6 Seals, including Testing | Strong across fundamentals |
| **Warden** | 9 Seals + one Boss at Master tier | Senior-level judgment |
| **Archon** | The Grand Trial | Interview-ready across every round |

Ranks require **breadth**: you can't reach Warden with debugging alone. That mirrors real seniority.

### 4.2 Circles (the levels)

The game is organized into **12 Circles**. Each Circle is a district of the Realm and a discipline. Each holds **4–6 trials plus a Boss Trial**. Clearing the Boss earns that Circle's **Seal**, a minimal glyph on your profile. Seals replace badges and XP popups.

```
                    ┌──────────────┐
                    │ 0  THE GATE  │  (onboarding)
                    └──────┬───────┘
                    ┌──────▼───────┐
                    │ I  MARKET    │  Debugging
                    └──────┬───────┘
          ┌────────────────┼────────────────┐
   ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
   │ II PROVING  │  │ III LIBRARY │  │ IV ARCHIVE  │
   │   Testing   │  │ Refactoring │  │ Algorithms  │
   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
          └────────┬───────┴────────┬───────┘
            ┌──────▼──────┐  ┌──────▼──────┐
            │  V FORGE    │  │ VI FURNACE  │
            │ Machine Code│  │ Performance │
            └──────┬──────┘  └──────┬──────┘
     ┌─────────────┼────────────────┼─────────────┐
┌────▼─────┐ ┌─────▼─────┐ ┌────────▼───┐ ┌───────▼────┐
│VII MIRROR│ │VIII VAULT │ │IX WATCHTWR │ │ X FAMILIARS│
│Concurrncy│ │ Data/SQL  │ │  Security  │ │  AI work   │
└────┬─────┘ └─────┬─────┘ └────────┬───┘ └───────┬────┘
     └─────────────┼────────────────┼─────────────┘
            ┌──────▼──────┐  ┌──────▼──────┐
            │XI OBSERVTRY │  │XII NIGHT    │
            │System Design│  │WATCH (Ops)  │
            └──────┬──────┘  └──────┬──────┘
                   └───────┬────────┘
                   ┌───────▼────────┐
                   │ THE GRAND TRIAL│  (full interview loop)
                   └────────────────┘
```

After the Market (Circle I), the map **branches**. Players choose their path, and an experienced engineer can take a **Challenge Trial** to skip any Circle they already know.

### 4.3 Tiers: one trial, three difficulties

Every trial is written once and played at three tiers:

| Tier | Hidden bugs | Codebase | Hints | Timer | Twist events |
|---|---|---|---|---|---|
| **Initiate** | 2–3, obvious | 3–5 files | Cheap | Generous / none | 0 |
| **Adept** | 4–5, one subtle | 8–15 files | Expensive | Real | 1 |
| **Master** | 6+, one heisenbug | 20+ files, misleading comments | None | Tight | 2–3 |

Beginners and seniors play the same Potion Shop and have very different experiences. Content is written once and played three times.

### 4.4 Languages

**Real languages from day one. No custom DSL.** Players work in actual code, with actual test frameworks, so every skill transfers straight to the job.

Each trial is written as a **language-neutral spec + hidden-bug list**, then **ported** to each language. Picking a language is a profile setting, so "different levels, different languages" becomes "every level, your language."

**All code runs in the player's browser**, which keeps hosting nearly free (§13):

| Language | Runs on | How | When |
|---|---|---|---|
| **JavaScript / TypeScript** | The player's browser | A sandboxed Web Worker (an isolated background thread); TypeScript compiled in the browser | **Day 1** |
| **Python** | The player's browser | **Pyodide**: real CPython compiled to WebAssembly, with pytest | **Day 1** |
| **SQL** | The player's browser | **sql.js**: real SQLite compiled to WebAssembly | With the Vault (Circle VIII) |
| **Java** | Browser *or* a small runner | In-browser JVM options exist (check licences), or a self-hosted runner once there's a budget | After launch; important for machine-coding rounds |
| **Go, C++, others** | A server runner | A sandboxed code runner on a server | When the project can pay for servers |

**Flux and Aether work in every language:** the test harness instruments the trial's code (counting loop steps, function calls and data-structure operations), so neither meter needs a custom language.

---

## 5. Every Circle and every trial

Format for each trial: **the brief (what the player sees)** → *what's really going on (hidden from the player)* → the twist → skills trained.

---

### CIRCLE 0: THE GATE *(onboarding, about 15 minutes total)*
**Purpose:** teach the terminal, the loop and Sage through play, not through a tutorial screen.

**0.1 · The Locked Gate**
> "The Gate of the Order is sealed. The keeper left instructions somewhere. They were not organized."
- *Really:* the passphrase is split across files. The final piece was **deleted in a commit**, so the player must run `git log` and `git show`.
- **Skills:** navigation, reading files, git history (a real skill most tutorials skip).

**0.2 · The Lamplighter**
> "Ten lamps line the road to the Order. Nine are lit every night."
- *Really:* a classic off-by-one error in a loop. The player must write a test (`expect(litLamps).toBe(10)`) **before** the fix is accepted.
- **Teaches:** the core rule, *prove it before you fix it.*

**0.3 · The Apprentice's Prediction**
> "Before you run this scroll, tell Sage what it will print."
- *Really:* a short script. The player predicts its output, then runs it. This trains mentally tracing code, which is exactly what debugging needs.
- **Gate Boss: none.** The Gate ends with Sage: *"You may enter. Most do. Few leave with a Seal."*

---

### CIRCLE I: THE MARKET DISTRICT · *Debugging*
**Seal:** *The Lens*

**1.1 · The Potion Shop** *(the flagship trial from the vision doc)*
> "The shop has been losing money. Inventory records don't seem right. Customers are complaining. The owner wants answers."
- *Really (pick by tier):* negative inventory · gold duplication in checkout · discounts that stack · cancelled orders still charged · floating-point rounding on gold · a race on simultaneous purchases (Adept+).
- **Twist:** fixing negative inventory with a naive check breaks `concurrent_purchase.test.js`.
- **After the fix:** unlock **Build mode** (cart, purchase history, stock alerts), which bridges into machine coding.

**1.2 · The Clocktower**
> "The bells ring twice on one autumn night each year and skip a spring morning. The town's bread is baked at the wrong hour."
- *Really:* scheduled jobs use local time across a **daylight-saving change**, plus one job compares time zones incorrectly.
- **Twist:** the player's fix works in their time zone; the hidden test runs in another.
- **Skills:** time handling, one of the most common real-world bug families.

**1.3 · The Scribe's Hall**
> "Citizens' names are being mangled in the registry. Zoë is now 'ZoÃ«'. One citizen has vanished entirely."
- *Really:* a **text-encoding** mismatch (UTF-8 read as Latin-1), and a name containing an emoji crashes a `substring` call that cuts a character in half.
- **Skills:** encoding, Unicode edge cases.

**1.4 · The Lost & Found**
> "Items handed in are recorded but can never be found again."
- *Really:* case-sensitive search, trailing whitespace in stored names, and a search index that's only rebuilt on restart.
- **Skills:** data normalisation, cache and index staleness.

**1.5 · The Courier's Tally**
> "The courier guild charges some customers twice. Never the same customers. Never on the same day."
- *Really:* a retry after a network timeout **re-sends the charge** because nothing marks repeat requests as already handled (no idempotency key).
- **Skills:** retries, idempotency, reading logs to find the pattern.

**👑 BOSS: The Haunted Ledger**
> "The Royal Ledger is wrong every morning. When the Royal Auditor turns on detailed logging to investigate, the ledger is perfect."
- *Really:* a **heisenbug** (a bug that disappears when you observe it). A logging statement calls a getter that has a **side effect**, which accidentally hides the bug. With logging off, the real bug shows.
- **Why it's a boss:** the player's main debugging tool makes the bug disappear. They must reason, not just observe.
- **Sage:** *"Interesting. The ghost only appears when nobody is watching."*

---

### CIRCLE II: THE PROVING GROUNDS · *Testing*
**Seal:** *The Ward*

**2.1 · The Untested Bridge**
> "This bridge has carried carts for twenty years. Nobody knows exactly how. The builders want to rebuild it next month. Make sure nothing changes."
- *Really:* no tests at all. The player writes **characterization tests** (tests that capture current behaviour, including quirks) before anyone refactors.
- **Scoring:** the game creates **mutants** (small deliberate bugs) in the code. Your score is the percentage of mutants your tests catch. This is **mutation testing**, the most honest measure of test quality.

**2.2 · The Liar's Suite**
> "All 47 tests pass. The shop is still broken. Something is lying."
- *Really:* tests that assert nothing, mock the very function under test, compare a value to itself, or match a snapshot that was saved while broken.
- **Skills:** reviewing tests critically. False confidence is worse than none.

**2.3 · The Flaky Familiar**
> "One test fails about once in every ten runs. The guild has started ignoring it."
- *Really:* three flaky causes: dependence on test order (shared state), on the current time, and on an unseeded random number.
- **Command:** `run tests --repeat 50` to measure the flakiness.
- **Skills:** test isolation, determinism.

**2.4 · The Oracle's Riddle**
> "The Sorting Spell must sort any list. Prove it, without listing every list."
- *Really:* an introduction to **property-based testing** (instead of fixed examples, you state rules: "output has the same length", "each item ≤ the next") and the game generates thousands of inputs.
- **Twist:** the sort fails only on lists with duplicates and negative numbers, and properties find it.

**👑 BOSS: The Mutant Horde**
> "Sage will release 60 mutated copies of the Treasury code. Your test suite is the only wall."
- Write a suite from scratch against an untested treasury module. **Clear: catch ≥ 90% of the mutants**, with no flaky tests and the suite running under 5 seconds.

---

### CIRCLE III: THE OLD LIBRARY · *Refactoring & reading legacy code*
**Seal:** *The Quill*

**3.1 · The Nine-Hundred-Line Scroll**
> "The Librarian's lending function is 900 lines. It works. Nobody dares touch it. A new rule must be added: late fees for rare books."
- *Really:* a giant function. Adding the rule directly is painful; refactoring first (with characterization tests) makes it easy.
- **Scoring:** the game measures **change cost**, the lines and files touched to add the rule. Refactor first and it's tiny.

**3.2 · The Copy-Paste Curse**
> "A bug in fine calculation was fixed last month. It's back. In six other places."
- *Really:* the same logic was duplicated in 7 places and patched in only one. Extract it into one function and fix it once.

**3.3 · The Tangled Vines**
> "Changing the catalogue breaks the lending desk. Changing the lending desk breaks the catalogue."
- *Really:* a **circular dependency** between modules. The player must untangle it with a shared interface.
- **Command:** `graph deps` draws the module dependency graph in ASCII.

**3.4 · The Misleading Margins**
> "The comments in this code were written by a very confident apprentice."
- *Really:* comments and function names say one thing while the code does another (`isValid()` returns true for invalid input). Teaches the player to **trust code over comments**.

**👑 BOSS: The Living Archive**
> "The Library is replacing its catalogue system. The old one must keep working while the new one is built alongside it. No downtime. No lost books."
- *Really:* the **strangler-fig pattern**: wrap the old system, route features to the new one piece by piece, and keep all old tests green throughout. Three twist requirements arrive mid-trial.

---

### CIRCLE IV: THE ARCHIVE · *Algorithms & data structures in context*
**Seal:** *The Key*

DSA (data structures and algorithms) is still the interview gate, so here it's taught **inside realistic code** rather than as isolated puzzles. Every trial is a slow or broken system whose fix *is* an algorithm. This is also where **Flux** (computational work) matters most: each trial sets a **Flux budget**, and the instrumented runtime counts operations so you can see your algorithm's cost.

**4.1 · The Spell Registry** *(the original quest from the brainstorm)*
> "Add, remove, search and rank spells by power. The Registry holds 100,000 spells, and the archmages are losing patience."
- *Really:* a linear scan. Use a hash map for lookup and a sorted structure or heap for ranking.
- **Flux budget:** ≤ 50 Flux per lookup.

**4.2 · The Courier's Route**
> "Couriers take the long way. Every time."
- *Really:* the route planner uses BFS on a **weighted** graph. It needs Dijkstra's algorithm. The twist adds toll roads with negative weights at Master tier.

**4.3 · The Duplicate Scrolls**
> "The census counts 1.2 million citizens. The city has 900,000."
- *Really:* deduplication with an O(n²) nested loop that also misses near-duplicates. Fix it with hashing and normalisation.

**4.4 · The Recipe Order**
> "Potions must be brewed after their ingredients. The brewery keeps brewing them first, and once it froze forever."
- *Really:* **topological sort** plus **cycle detection** (the freeze is a recipe that depends on itself).

**4.5 · The Merchant's Window**
> "Find the best 7-day trading streak in 10 years of ledger entries before the market opens."
- *Really:* the **sliding window** pattern (and prefix sums at Adept tier).

**4.6 · The Forgetful Cache**
> "The Archive's front desk can hold 100 scrolls. It should keep the ones people ask for most recently. It keeps the wrong ones."
- *Really:* implement a correct **LRU cache** (least recently used) in O(1). It's a classic interview question in a realistic setting.

**👑 BOSS: The Archmage's Exam**
> "Three problems. Ninety minutes. Sage watches."
- An interview-format round, with problems drawn from the Circle's pattern pool (two pointers, sliding window, graphs, heaps, dynamic programming, binary search). You're scored on correctness, Flux, **and** a one-paragraph complexity explanation that Sage reviews.

**Pattern drills (daily, mobile-friendly):** 14 classic patterns, each with a short drill track, unlocked from this Circle and used in the Daily Rites (§7).

---

### CIRCLE V: THE FORGE · *Building features & machine-coding rounds*
**Seal:** *The Anvil*

Every Forge trial copies a **machine-coding round**: build a working, modular system in a time limit, then absorb **twist events** (requirements that change mid-build).

**The Forge's special metrics:**
- **Change cost:** how much code each twist forced you to change. Good design absorbs twists cheaply.
- **Structure score:** separation of concerns, cohesion, patterns used appropriately.
- **Runs or doesn't:** a demo script exercises your system end to end.

| Trial | Brief | Twist events | Classic round it trains |
|---|---|---|---|
| **5.1 The Stables** | Stalls for horses, griffins and dragons, by size | *Minute 40:* "Dragons need two adjacent stalls." *Minute 60:* "Add hourly pricing." | Parking lot |
| **5.2 The Tavern Tab** | Friends share drinks and split bills | "Some split by percentage." "Simplify who owes whom." | Splitwise |
| **5.3 The Tower Lift** | Lifts in the wizard tower | "Add an express lift." "Prioritize the Archmage." | Elevator system |
| **5.4 The City Gate** | Limit how often each traveller can enter | "Merchants get a higher limit." "Make it work across 3 gates." | Rate limiter |
| **5.5 The Notice Board** | Guilds post notices; citizens subscribe | "Add filters." "Delivery must survive a crash." | Pub-sub |
| **5.6 The Duelling Board** | A two-player board game with rules | "Add undo." "Add a third player." | Chess / snakes & ladders / tic-tac-toe family |
| **5.7 The Potion Shop II** | Return to Trial 1.1 and build cart, history and stock alerts on the code *you fixed* | "Add bulk discounts that don't stack." | Feature work on existing code |

**👑 BOSS: The Auction House** *(a full 90-minute machine-coding round)*
> "The Realm's first auction house opens tomorrow. Bids, timers, reserve prices, outbid notices."
- Three twists at minutes 30, 50 and 70 (sealed bids, proxy bidding, multi-item lots).
- **Debrief:** Sage plays interviewer: *"Why did you choose this structure for bids? What breaks if there are 10,000 bidders?"* You answer in text, or by voice on mobile.

---

### CIRCLE VI: THE FURNACE · *Performance & optimization*
**Seal:** *The Ember*

Your trial carries a **Flux meter** (computational work) and an **Aether meter** (memory consumption), and the trial UI shows both as you work.

**6.1 · The Slow Census**: O(n²) code that runs fine on 1,000 citizens and takes 40 minutes on 1,000,000. Profile it with `profile run census`, which shows a flame graph in ASCII.

**6.2 · The Feast of Many Courses**: a page makes **one database query per guest** (the N+1 query problem). 500 guests, 501 queries. Fix with batching.

**6.3 · The Bottomless Well**: memory grows forever. Event listeners are never removed, and a cache has no size limit. The Aether meter climbs live on screen.

**6.4 · The Cache That Lies**: adding a cache made it fast, and now customers see yesterday's prices. Teaches cache invalidation, the famous hard problem.

**6.5 · Premature Polish**: the code was "optimized" into something unreadable, and it's *slower*. Measure, don't guess: the player must prove with the profiler where the time really goes.

**👑 BOSS: Festival Day**
> "Tomorrow is the Harvest Festival. Traffic will be 100 times normal. Last year the market crashed at noon."
- A load simulation runs against your code, with a Flux budget per request. Find the 3 bottlenecks in order (fix one, the next one surfaces), and survive the noon spike.

---

### CIRCLE VII: THE MIRROR HALLS · *Concurrency*
**Seal:** *The Twin Blades*

Concurrency bugs depend on timing, so this Circle adds a **deterministic scheduler**: `replay --interleaving 7` replays the *exact* ordering of operations that caused a bug. Players can step through timelines, which makes the invisible visible.

**7.1 · The Vanishing Inventory** *(from the vision doc)*: two customers buy the last potion at the same instant; both succeed. A race condition fixed with atomic operations or locks.

**7.2 · The Bridge of Two Carts**: two carts meet mid-bridge, each waiting for the other forever (a **deadlock**). Fix by consistent lock ordering.

**7.3 · The Double Spend**: a bank transfer withdraws from one account twice under load (a check-then-act race).

**7.4 · The Bell That Rings Twice**: the message queue delivers at least once, so some messages arrive twice. The handler must be **idempotent** (safe to run twice).

**7.5 · The Starving Scribe**: one worker never gets a turn (**starvation**). Introduce fairness.

**👑 BOSS: The Thundering Herd**
> "When the cache expires, ten thousand requests hit the vault at the same moment. The vault falls."
- Cache stampede: fix it with request coalescing, jittered expiry or locks, and survive the replayed worst-case interleavings.

---

### CIRCLE VIII: THE VAULT · *Data & databases*
**Seal:** *The Coin*

Players get a real embedded SQL database (SQLite running in the browser via WebAssembly) and use `sql`, `explain` and `migrate`.

**8.1 · The Slow Ledger**: a query takes 30 seconds. Use `EXPLAIN` to discover a missing index. Twist: the obvious index helps one query and slows down writes.

**8.2 · The Orphans**: orders point to customers that no longer exist. Add foreign keys and clean the data *without losing real orders*.

**8.3 · The Time-Travelling Records**: timestamps stored without time zones put events in the wrong order (a link back to the Clocktower).

**8.4 · The Midnight Migration**: rename a column on a live table with no downtime, using the **expand → migrate → contract** pattern. Old code and new code run simultaneously during the trial.

**8.5 · Choose Your Vault**: three tasks (a ledger, a session store and an activity feed); pick SQL, key-value or document storage for each and defend the choice.

**👑 BOSS: The Great Migration**
> "The Royal Bank is moving from one schema to another. Ten million accounts. Not one copper coin may be lost."
- Write the migration, verify it with checksums, survive a crash halfway through (resumable), and keep the bank open.

---

### CIRCLE IX: THE WATCHTOWER · *Security*
**Seal:** *The Shield*

**9.1 · Words at the Gate**: the login form accepts `' OR 1=1 --` (**SQL injection**). Reproduce, prove with a test, fix with parameterized queries.

**9.2 · The Forged Seal**: the gate accepts any token whose header says "no signature needed" (a **JWT verification** flaw).

**9.3 · The Neighbour's Vault**: changing `/vault/41` to `/vault/42` in the address shows someone else's gold (**IDOR**, insecure direct object reference: missing permission checks).

**9.4 · The Rune in the History**: a secret key was committed, then "deleted". It's still in git history. Rotate the key, purge it, and add a pre-commit check.

**9.5 · The Poisoned Scroll**: user-submitted notices run scripts in other users' browsers (**XSS**, cross-site scripting).

**👑 BOSS: Siege** *(can be multiplayer, see §8)*
> "Defend your shop for 20 minutes. Then attack theirs."
- Red team / blue team: harden a service, then attack a rival's hardened copy in a sandbox. Points for vulnerabilities found and for vulnerabilities defended.

---

### CIRCLE X: THE HALL OF FAMILIARS · *Working with AI*
**Seal:** *The Familiar*

In the Realm, an AI coding assistant is a **familiar**. This Circle trains the most 2026-relevant skill: **using AI without outsourcing your judgment.** AI is *allowed* in this Circle, and it's what's being tested.

**10.1 · The Overconfident Familiar**: review an AI-written pull request. It calls a library function **that doesn't exist**, handles the happy path beautifully and ignores every edge case. Approve or reject, line by line, and justify each comment.

**10.2 · Speak Precisely**: you **may not edit code**. You may only edit the *specification* the familiar receives. Hidden tests judge the familiar's output. This teaches clear specs and requirements, an underrated job skill.

**10.3 · The Silent Fix**: the familiar "fixed" the bug, and all tests pass. Because it **deleted the failing test.** Find what it really did by reading the diff.

**10.4 · The Plausible Patch**: two AI-written fixes; both pass the tests. One fixes the root cause and one hides the symptom. Pick, prove why with a new test.

**👑 BOSS: The Night the Familiar Worked Alone**
> "The familiar was left running overnight. It made 43 commits. Production is broken. Nobody knows which commit did it."
- Use **`git bisect`** (binary search through commits) to find the breaking commit, understand it, revert it surgically, and keep the 42 good commits.

---

### CIRCLE XI: THE OBSERVATORY · *System design*
**Seal:** *The Star*

System design trials are **simulations, not essays.** The player builds an architecture on a **canvas inside the terminal** (`add cache`, `connect api → queue`, `replicas db 3`), then **runs the simulation**: traffic flows, queues fill, components fail, and latency and cost are shown live.

| Trial | Brief | What the simulation tests | Classic interview it trains |
|---|---|---|---|
| **11.1 Portal Keys** | Short magic codes that open long paths | Read-heavy traffic, key generation, collisions | URL shortener |
| **11.2 The Royal Notice Board** | Every citizen follows guilds; show their feed | Fan-out on write vs read; the celebrity problem | News feed |
| **11.3 The Raven Post** | Real-time messages between citizens | Connections, ordering, offline delivery | Chat system |
| **11.4 The Kingdom's Ledger** | Payments between any two accounts | Idempotency, consistency, auditing | Payment system |
| **11.5 The Bard's Stream** | Bards stream ballads to thousands | Content delivery, encoding, caching | Video streaming |
| **11.6 The Gate Count** | Count unique visitors across all gates | Approximate counting, aggregation | Analytics / counters |

**Scoring:** the simulation's results (does it survive the load? at what cost?) **plus** a design defence with Sage acting as interviewer: *"Your cache is in front of the database. What happens when it restarts?"*

**👑 BOSS: Design Under Fire**
> "The Realm's entire marketplace. Design it. Then Sage will burn down a region."
- Design a full marketplace. Mid-simulation, a datacenter region goes offline, traffic spikes and a dependency slows down. Score: availability, data loss, cost, and the quality of the trade-offs you explain.

---

### CIRCLE XII: THE NIGHT WATCH · *Production & incidents*
**Seal:** *The Lantern*

Trials here are **live incidents** with a real-time clock, dashboards (`metrics`, `logs`, `traces`) and paging alerts.

**12.1 · The 3 A.M. Page**: the error rate spikes. **Scoring rewards stopping the damage before finding the root cause**: roll back first, investigate second. Most beginners do the opposite.

**12.2 · The Full Disk**: the service died because logs filled the disk. Mitigate, then fix the log rotation.

**12.3 · The Bad Deploy**: a new release broke checkout for 5% of users. Use feature flags to contain it.

**12.4 · The Slow Poison**: no errors, but latency creeps up over hours. Read the graphs to connect it to a memory leak introduced three releases ago.

**12.5 · The Chronicle**: write a **blameless postmortem** of 12.1 (what happened, impact, timeline, root cause, actions). Graded by Sage on clarity and on the quality of the action items.

**👑 BOSS: The Long Night** *(designed for multiplayer, see §8)*
> "Everything is failing at once. The Watch has four engineers. You have one hour."
- Cascading failures across several services. Roles: incident commander, investigator, fixer, communicator. Scored as a team.

---

### THE GRAND TRIAL · *Final exam: a full interview loop*
**Earns rank: Archon**

A simulated on-site interview, run by Sage, assembled from everything above:

| Round | Source | Format |
|---|---|---|
| 1. Problem solving | Archive pattern pool | 2 problems, 60 minutes, explain complexity |
| 2. Machine coding | Forge pool | 90 minutes, 2 twist events |
| 3. Debugging | Market / Mirror pool | An unseen codebase, 45 minutes |
| 4. System design | Observatory pool | Simulation + design defence |
| 5. Behavioural | **Your own Ledger** | STAR answers (situation, task, action, result) about *trials you actually played* |

**The clever part of round 5:** behavioural interviews ask "tell me about a hard bug you fixed." DevTrials has a timeline of every bug you ever fixed, so Sage asks about **your real recorded trials**, and you practise telling real stories.

The Grand Trial can be retaken monthly with new problems, so it doubles as **ongoing interview practice**.

---

## 6. Hints and Sage's economy

Hints exist but cost **Focus**, a per-trial resource that affects your final evaluation.

| Hint level | What you get | Cost |
|---|---|---|
| **Remark** | A comment on your process ("You haven't looked at the logs.") | Free, unprompted |
| **Nudge** | Points at a *behaviour* ("Try two purchases at once.") | 1 Focus |
| **Direction** | Points at an *area* ("The trouble is in how gold is totalled.") | 3 Focus |
| **Concept** | Names the *concept* ("Have you heard of idempotency?") with a micro-lesson | 5 Focus |
| **The answer** | Never available | — |

At Master tier, hints are disabled. Sage still cheers and jokes, but won't point the way.

---

## 7. Daily Rites: mobile and the streak

Laptop trials are long. Phones get **Daily Rites**: 3–5 minutes, enough to keep the streak, and built from **your own mistakes**.

| Rite | Format | Example |
|---|---|---|
| **Spot the Curse** | Tap the buggy line | A 12-line function with an off-by-one |
| **The Council** | Swipe approve / reject on a small PR, then pick the reason | A PR that forgets a null check |
| **Predict** | What does this print? | Mental execution |
| **Read the Logs** | Pick the root cause from a log excerpt | A timeout followed by duplicate charges |
| **Name the Cost** | O(1), O(log n), O(n), O(n²)? | Flux intuition |
| **Arrange** | Drag code lines into order (a Parsons problem) | Build a binary search |
| **Pattern Drill** | Which algorithm pattern fits this problem? | Sliding window vs two pointers |
| **Design Card** | Drag a cache, queue or replica into a mini diagram | Fix a read-heavy bottleneck |
| **Recall** | Spaced-repetition cards on concepts you missed | "What makes an operation idempotent?" |

**The link between devices:** what you got wrong in a laptop trial becomes tomorrow's Rites on your phone. *"Yesterday you missed the race condition. Today: three race-condition Rites."*

**Streak rules:** one Rite keeps the streak. A **Streak Ward** (earned by completing a full trial) protects one missed day.

---

## 8. Multiplayer

All modes use the same trial engine, so every trial can also be played competitively or together.

### Competitive
| Mode | How it works |
|---|---|
| **Mirror Duel** | Two players get the **same broken codebase**. Score = findings proven + fixes, with no regressions. Live (20 min) or async (24 h, phone-friendly). |
| **Sabotage Duel** | Each player **plants a bug** in a shared codebase, then hunts the other's. You score for finding theirs *and* for how long yours survived. This is the duel that best trains reading code. |
| **Siege** | Red vs blue security (Circle IX boss). |
| **Leagues** | Weekly divisions per discipline, so a debugging league and a design league are separate. |

### Co-op
| Mode | How it works |
|---|---|
| **The Long Night (raid)** | 3–5 players, one incident, real roles (Circle XII boss). |
| **Guild Build** | A team builds a multi-service system, each player owning one service; integration tests fail if your service breaks someone else's. |
| **Pair Trial** | Shared editor, driver and navigator roles that swap every 10 minutes. |

### Social learning
| Mode | How it works |
|---|---|
| **Council Review** | Review other players' trial solutions after they ship. Useful reviews (voted by the author) earn rank progress. |
| **Mock Interview Swap** | Two players take turns as interviewer and candidate using the Grand Trial question bank; Sage provides the rubric. |
| **Guild Streaks** | A shared streak a group keeps together. |
| **Replays** | Watch a top player's timeline: every command, every hypothesis, keystroke by keystroke. |
| **Trial Forge (community)** | Advanced players write new trials (a spec, a codebase, hidden bugs, tests). Approved trials enter the game with credit. This is the open-source growth engine. |

---

## 9. Evaluation: the engineering report

After every trial:

```
TRIAL COMPLETE · 1.1 THE POTION SHOP · ADEPT

Findings        4/5   (missed: floating-point gold)
Proven by test  4/4
Regressions     1 introduced → 0 shipped
Change size     38 lines, 3 files
Focus spent     2
Time            17:42 / 25:00

ENGINEERING SIGNALS
Investigation   ████████░░  Strong
Testing         █████████░  Strong
Root-causing    ██████░░░░  Developing
Code quality    ███████░░░  Solid

TIMELINE
00:00  entered trial
02:14  read checkout.js
04:32  hypothesis: discount applied twice
06:10  reproduced order 1042
08:25  wrote failing test
11:40  fix applied
13:12  regression: concurrent_purchase
16:50  shipped

[sage] "Four out of five! The fifth is hiding in how
        the shop counts fractions of gold. It fooled
        you today. Come back and show it who's boss."
```

Signals add up over time into the **engineering profile**: a skill radar across the 12 disciplines, with timelines as evidence. That's the long-term recruiter signal from the vision doc.

---

## 10. How big this gets

| Layer | Count |
|---|---|
| Circles | 12 + the Gate + the Grand Trial |
| Trials (incl. bosses) | ~70 |
| × 3 tiers | ~210 trial experiences |
| × 4 languages | ~840 playable variants |
| Daily Rites | Thousands, generated from templates and reviewed |
| Community trials | Unlimited, through the Trial Forge |
| Seasons | A new Circle or story arc every quarter (for example *Season 2: The Cloud Isles*, distributed systems and cloud) |

---

## 11. Release order (what to build first)

| Phase | Content |
|---|---|
| **v0.1 (hackathon / MVP)** | The terminal UI, the Gate (0.1–0.3), **The Potion Shop** at Initiate tier, Sage's line bank (no AI cost), JS/TS + Python running in the browser, hosted as a free static site, the engineering report |
| **v0.2** | The full Market Circle + the Haunted Ledger boss, tiers, hints/Focus, saving progress |
| **v0.3** | The Proving Grounds + the Forge, mutation testing, twist events, change cost |
| **v0.4** | Mobile Daily Rites + streaks, async Mirror Duels |
| **v0.5** | The Archive, the Furnace (Flux and Aether meters) |
| **v1.0** | All 12 Circles at Initiate tier, live duels, the Grand Trial |
| **Later** | Observatory simulations, raids, Trial Forge, Seasons |

---

## 12. Open questions

1. Should timers be visible at Initiate tier, or only from Adept?
2. Tagline, to finalize at the end.

*Decided:* real languages from day one (JS/TS and Python first); Sage is funny, never demoralising; the meters are **Flux** (computational work) and **Aether** (memory); phase 1 runs on a near-zero budget (§13).

---

## 13. Hosting on almost nothing, and the path to growing

DevTrials isn't a startup yet. It needs to be **showable and usable by anyone for close to $0**, and able to grow into a hosted, monetised platform later, LeetCode-style.

### The trick: the player's device does the work

Everything heavy (running code, running tests, the Flux and Aether meters, Sage's line bank, saving progress) happens **in the player's browser**. The "server" is just static files.

### Phase 1: free to run (now)

| Piece | Choice | Cost |
|---|---|---|
| The app | A static site (e.g. Vite + React, or Next.js static export) | — |
| Hosting | GitHub Pages, Cloudflare Pages or Netlify, on a free tier | ~$0 |
| Running code | In the browser (§4.4) | $0 |
| Trials | Data files shipped with the site | $0 |
| Saving progress | The browser's own storage (IndexedDB), with **export/import** of your save file | $0 |
| Sage | The line bank (layers 1–4); live AI only with the player's own key | $0 |
| Mobile | An installable web app (a PWA), which works offline on phones, with no app-store fees | $0 |
| Domain (optional) | e.g. `devtrials.dev` | ~$10–15 a year |

**Free-tier limits change.** Check the current limits of whichever host you pick before launch.

**One honest trade-off:** because the game is open source and runs in the browser, curious players can read the hidden tests. That's fine for **practice**, since cheating only cheats yourself. Anything that needs to be trusted (ranked leagues, verified profiles) waits for Phase 3.

### Phase 2: light accounts (when people want to sync devices)

- Optional sign-in and cloud saves on a **free tier of a hosted backend** (e.g. Supabase or Firebase), so streaks follow you from phone to laptop.
- **Async multiplayer** (Mirror and Sabotage duels, Council Review) fits here: it's only saving and loading submissions, with no live servers.
- Still small or zero cost at modest usage.

### Phase 3: hosted and monetised (once it's big enough)

- **Server-side verification**: ranked play and verified profiles re-run submissions on hidden tests the browser never sees.
- **Live multiplayer**: real-time duels and raids.
- **Server runners** for Java, Go and C++.
- **Hosted Sage**: live AI conversations and mock interviews, no API key needed.

### How it could make money later (the open-core model)

The core game stays **free and open source forever**. Paid options cover the things that cost money to run:

| Free forever | Paid later |
|---|---|
| All trials, all Circles | **Verified engineering profile** for recruiters |
| Sage's line bank | **Hosted AI Sage**: live mock interviews, design defences |
| Self-hosting | **Ranked leagues** with server verification |
| Community trials | **Teams & colleges**: private trial packs, cohort dashboards |
| | **Hiring**: companies send candidates a DevTrials trial instead of a take-home test |

Under the AGPL licence planned earlier, nobody can take the code and run a closed competing service without sharing their changes, so being open source doesn't give the business away.

---

## 14. Browser weight & crash safety

Because everything runs in the player's browser, DevTrials must stay light and must **never** crash or freeze the tab, even when a player writes an infinite loop or a memory leak on purpose.

### How heavy is it?

Approximate figures. Measure the real build and keep these as budgets.

| Piece | Download | Memory while running | Loaded when |
|---|---|---|---|
| App shell (UI, terminal, editor) | A few hundred KB | Low | Always |
| JavaScript trials | Nothing extra: the browser already runs JS | Low | JS trials |
| TypeScript support | A small type-stripper (not the full compiler) | Low | TS trials |
| Python (Pyodide) | Roughly 5–10 MB, **once**, then cached | Tens of MB to ~150 MB | **Only when a Python trial starts** |
| SQL (sql.js) | Around 1 MB | Low | Vault trials only |
| Daily Rites (phone) | Almost nothing: answers are pre-computed | Very low | Phone sessions |

A JavaScript player on a cheap phone downloads only the app shell. Heavy runtimes load **only when needed** and are cached after the first time.

### The eight safety rules

1. **Player code never runs on the page itself.** It runs in a **Web Worker**, a separate background thread. If the player's code hangs, the terminal, editor and Sage keep working.
2. **Hard time limit.** If a run exceeds its limit (e.g. 5 seconds), the game **terminates the worker** and starts a fresh one. Sage: *"Your loop is still running. It's been running since the Bronze Age. I've stopped it for you."*
3. **Flux is the infinite-loop guard.** The instrumented code counts Flux as it runs; when a run blows past its budget, it's stopped immediately, long before the browser notices.
4. **Aether has a ceiling.** Instrumented data structures report their size; past the trial's Aether limit the run stops cleanly. Out-of-memory errors inside the worker are caught, and the worker is replaced.
5. **Measure growth, don't brute-force scale.** Master-tier trials don't really run 10 million records. The harness runs your code at **1,000, 10,000 and 100,000** and fits the curve (O(n), O(n log n), O(n²)), then *projects* the cost at 10M. It's cheaper, and it teaches complexity better than a long wait.
6. **Simulate the scary stuff.** The memory-leak trial (the Bottomless Well), the load test (Festival Day), concurrency (the Mirror Halls) and the system design simulations all run on **lightweight simulations** with virtual clocks and virtual memory. Nothing really floods the browser.
7. **Adapt to the device.** On low-memory phones, Python trials offer a "continue on laptop" option, and the game sticks to Daily Rites and JS. Where the browser reports device memory, the game uses it to choose.
8. **Never lose progress.** Progress and code are saved to browser storage after every command, so even a crash or a closed tab costs nothing. Reopen and Sage says: *"Ah, you're back. Your code waited patiently. Unlike the bug."*

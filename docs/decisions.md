# Design decisions

DevTrials was designed and directed by Nidhi Iyer and built with AI pair-programming. This log records the calls that shaped it, what was rejected, and why, so the reasoning is visible and not only the result.

## Product

**Teach the job, not the puzzle.** LeetCode-style problems train one skill. Real engineering is landing in an unfamiliar, broken codebase and working out what's wrong. Every trial is a small codebase with hidden bugs, not a function signature.

**A fix only counts once a test proves the bug.** A bug is *proven* when the player's test fails on the original code and passes with only that bug's reference fix applied. Hidden regression tests run on every run. This rewards the habit interviewers and teams actually look for: reproduce first, then fix.

**Real languages, not a made-up one.** Players write real JavaScript with a Jest-style API, so what they practise transfers.

**Client-side only, and it must never freeze the browser.** No server means free hosting and nothing to break. Player code runs in a Web Worker with a hard timeout, and it is instrumented to meter work (Flux) and memory (Aether), which doubles as a runaway-code guard.

**The first 30 seconds happen inside a trial.** A short intro, then straight into the Gate. The Realm opens as a reward, not a menu.

**A streak like GitHub's.** A day counts when you run tests or clear a trial, the two actions that mean you practised. Reading code alone doesn't count. The streak survives until midnight, so it isn't broken in the morning before you've had a chance to play.

**Saves stay on the device**, with export and import, so there's no account to make.

**A profile is a link, not an account.** Everything on it is packed after the `#`, which browsers don't send to servers. That makes it self-reported, and the page says so.

**The leaderboard checks code, not claims.** An entry is a GitHub issue holding the player's changed files. One job runs them with the game's own engine and scoring, in a container with no network, no secrets and a read-only disk. A second job can write to the repo but never runs player code. Scores live on a separate `leaderboard` branch, so entries don't fill `main` with commits or redeploy the site. Only trials with code count, because the others are just an answer. It can't prove who wrote a solution: the trials and their fixes are open source, and a determined cheat could also forge the checker's output. The worst they gain is a false score, and it can be removed by hand.

## Sage

**A mentor with a personality, never a cheerleader or a critic.** Sage is dry, funny and sarcastic about the bug, never about the player, and never gives the answer. Sage doesn't repeat a line.

**Sage has a temper.** Nidhi asked for a Sage who gets angrier when people fail. So mood is a rule, not decoration: grumpy for a syntax error, furious for a first regression, and a full eruption for a second one or for shipping broken code. Two limits keep it kind: the anger is always at the bug, and every angry line says what to do next. After four runs without progress Sage stops shouting and turns gentle.

**Sage has no gender.** Sage is "Sage" or "they", in copy, art notes and code.

**Sage is a mountain.** The first Sage was a small wizard whose beard hid their face. Nidhi didn't like the character or the colours, and chose a new direction from three: Sage's head is the mountain and the long beard is the road up it. A visible face gives the temper somewhere to show.

**Sage's familiar is Patch, a moth.** The first draft gave Sage a black cat. Nidhi asked for something more inventive, so the familiar became a moth: the first recorded computer "bug" was a moth taped into the Harvard Mark II logbook in 1947. Patch is drawn to light the way it's drawn to anomalies, and sleeps on sealed cards.

## Look and feel

**Rejected: four generated directions.** A pinball table, an evidence board, a 1980s Mac stack and a conventional dark IDE were all mocked up and all turned down. They were costumes over the same layout, with no authored art and no point of view.

**Second look: a tarot gallery at night (replaced).** Nidhi built a mood board (a black cat with tarot cards, gnome wizards, spell duels, an art-nouveau Witch card; midnight navy, purple, emerald and candle gold) and pointed to the scroll-driven gallery at 100yearsmonet.com. Together these became the direction:

- every Circle of the Realm is a tarot card in a gold frame;
- the Realm is a candle-lit hall you walk down by scrolling, with cards on both walls; sealed Circles hang face down;
- choosing a card takes it off the wall and flips it to show its trials, and stepping in grows it until you're inside;
- proving a bug is the signature moment: a face-down card turns over in gold and names the test that proved it;
- the streak is a wall of candles.

**Chosen: the long beard.** Home, map and trial are one place: you climb Sage's beard, tarot cards mark the stops, and inside a trial the case notes are written on the beard. What carried over from the gallery: the cards, Patch, the streak (now lanterns) and the card that turns over when a bug is proven.

**Colour says how the code is doing.** Pine green while you work, moonlight when a bug is proven, lava when something that worked is broken.

**The 75 shows what isn't built.** A list of 75 with four playable could look like a promise kept. The page says which four are ready and marks the rest as planned.

**Real art over decoration.** The cards are the 1909 Rider–Waite–Smith deck by Pamela Colman Smith (public domain), recoloured to three inks (the full-colour scans are in `tools/cards/`), until DevTrials' own illustrations replace them. [docs/art/style-guide.md](art/style-guide.md) is the brief and prompt pack for that set.

**Clear of other people's worlds.** No wands, school robes, houses or castles, and no borrowed characters.

**Type.** Grenze Gotisch, a friendly blackletter, for titles; Alegreya Sans for the interface and grades, where single gothic letters would be misread; JetBrains Mono only for code.

**Motion where it means something.** The card flip, the moonrise and the eruption. With reduced motion they simply appear. On phones the climb becomes a flat wall of cards.

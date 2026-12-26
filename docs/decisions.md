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

## Sage

**A mentor with a personality, never a cheerleader or a critic.** Sage is dry, funny and sarcastic about the bug, never about the player, and never gives the answer. Sage doesn't repeat a line.

**Sage has no gender.** Sage is "Sage" or "they", in copy, art notes and code.

**Sage is a small wandering wizard whose beard hides their face.** Expression comes from the hat, hands and pose, which keeps the character readable at small sizes and leaves room for an illustrator.

**Sage's familiar is Patch, a moth.** The first draft gave Sage a black cat. Nidhi asked for something more inventive, so the familiar became a moth: the first recorded computer "bug" was a moth taped into the Harvard Mark II logbook in 1947. Patch is drawn to light the way it's drawn to anomalies, and sleeps on sealed cards.

## Look and feel

**Rejected: four generated directions.** A pinball table, an evidence board, a 1980s Mac stack and a conventional dark IDE were all mocked up and all turned down. They were costumes over the same layout, with no authored art and no point of view.

**Chosen: a tarot gallery at night.** Nidhi built a mood board (a black cat with tarot cards, gnome wizards, spell duels, an art-nouveau Witch card; midnight navy, purple, emerald and candle gold) and pointed to the scroll-driven gallery at 100yearsmonet.com. Together these became the direction:

- every Circle of the Realm is a tarot card in a gold frame;
- the Realm is a candle-lit hall you walk down by scrolling, with cards on both walls; sealed Circles hang face down;
- choosing a card takes it off the wall and flips it to show its trials, and stepping in grows it until you're inside;
- proving a bug is the signature moment: a face-down card turns over in gold and names the test that proved it;
- the streak is a wall of candles.

**Real art over decoration.** The cards are the 1909 Rider–Waite–Smith deck by Pamela Colman Smith (public domain), tinted into the night palette, until DevTrials' own illustrations replace them. [docs/art/style-guide.md](art/style-guide.md) is the brief and prompt pack for that set.

**Clear of other people's worlds.** No wands, school robes, houses or castles, and no borrowed characters.

**Type.** IM Fell, a revival of 17th-century letterpress type, carries titles and story lines; Inter for the interface; JetBrains Mono only for code.

**Motion where it means something.** The hall, the card flip and the proof reveal. On phones and with reduced motion, the hall becomes a flat wall of cards and the reveal appears without the flip.

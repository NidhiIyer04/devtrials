# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Players (primary):** developers from beginners to advanced, including job seekers preparing for interviews and machine-coding rounds. They play in short daily sessions, on desktop and on phones, and come back for the streak.
- **Recruiters and engineers evaluating the author (secondary):** they open the link from a résumé or GitHub, play for a minute, then look for how it works and who made it. The game comes first; the story of how it was built is one click away and in the README.

## Product Purpose

DevTrials is an engineering escape room. Each trial drops the player into a broken codebase. They investigate, prove each bug with a test that fails, fix it without breaking anything, and ship. Then they get an engineering report on how they worked, not just whether they passed.

Success: players build job-ready habits (read before changing, prove before fixing, no regressions) and keep returning daily; evaluators come away convinced the author can design and ship a real product.

## Positioning

Not puzzles with one right answer. Real JavaScript runs in the browser against hidden bugs and sealed regression checks. A bug only counts as found when the player's own test fails on the broken code and passes once that bug alone is fixed. The report grades investigation, testing, root-causing and regression safety.

## Operating Context

- Runs entirely client-side (code executes in a Web Worker with metering and timeouts); hosted free on GitHub Pages; saves in localStorage with export/import.
- Built by Nidhi Iyer: idea, game design and product direction are hers; built with AI pair-programming. Credit lines say exactly that.

## Capabilities and Constraints

- Trials: The Gate (G1 Locked Gate, G2 Lamplighter, G3 Prediction) and Trial 001 The Potion Shop. Twelve more Circles plus a Grand Trial are designed but sealed.
- Terminology: **Flux** = computational work, **Aether** = memory allocated, **Focus** = hint budget, **Circles** = disciplines on the Realm map, **anomaly** = a hidden bug.
- Mentor **Sage**: no gender (name or they/them only), funny-sarcastic but never demotivating, never repeats a line.
- **The DevTrials 75**: a curated list across 16 interview topics (docs/interview-coverage.md). Four are playable; the page labels the rest as planned.
- Sage's temper: grumpy, then furious on a regression, erupting on a repeat or a broken ship, gentle when the player is stuck. Angry at the bug, never the person.
- Streak: a day counts when the player runs tests or clears a trial. Shown GitHub-style (heatmap, current and longest streak).
- Must stay light and must never freeze the browser. Real languages, not a DSL. Near-zero hosting cost. Fully open source (AGPL-3.0).
- Undecided: multiplayer, more languages, monetisation.

## Brand Commitments

- Name: DevTrials. Tagline still undecided.
- No Harry Potter or Kung Fu Panda names, characters or imagery.

## Evidence on Hand

- Live site: https://nidhiiyer04.github.io/devtrials/ · Repo: https://github.com/NidhiIyer04/devtrials
- Design doc: docs/gameplay-design.md
- No users, testimonials, metrics or press yet. Do not invent any.

## Product Principles

1. Prove, don't guess: every claim the player makes is backed by a test.
2. Real code, real stakes: hidden bugs, sealed regressions, honest reports.
3. Mentor, not judge: Sage teases and even erupts, but only at the bug.
4. Light enough for any laptop or phone; free to host.
5. Show the thinking: the product explains how it works and why it was built this way.

## Accessibility & Inclusion

Respect prefers-reduced-motion; keyboard reachable; readable contrast on dark surfaces; usable on a 375px phone.

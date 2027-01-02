# DevTrials art style guide and prompt pack

Art direction by Nidhi Iyer. This file is the brief for every illustration in DevTrials, so the set looks like one world no matter which tool or artist makes it.

## The world in one line

A pine valley at night, and a mountain named Sage whose long white beard is the road you climb.

## Illustration style

- Flat shapes, no outlines. Two or three tones per shape: a light side and a shade side, split by one clean curve.
- Big simple silhouettes that read at 64px. Detail only where it tells you something (the patch on the hat, the sign on a door).
- Everything is drawn in code, in `src/ui/drawings.ts`, so it stays sharp, tiny and recolourable.
- Never: glossy 3D, neon glow, wands, school robes, castles, house crests (keep clear of Harry Potter).

## Palette

| Role | Hex |
|---|---|
| Night, darkest to lightest pine | `#072523` `#0c3b37` `#0b4541` `#14524b` `#1b6055` |
| Moss: fixed, done | `#3b9a84` |
| Mint: quiet text on dark | `#9fd8c0` |
| Moonlight: proven | `#fbe9a6` |
| Beard, paper | `#fff6dc` `#fff1c9`, shade `#dcc994` |
| Hat, danger, main button | `#e2472c`, `#b8321d` |
| Gold: proven tag, warnings | `#f2b33d` |
| Ink | `#16302c` |

## Characters

### Sage, the mentor

Sage is never he or she. Always "Sage" or they/them, in art notes, prompts and code.

A mountain with a face: a tall patched red hat with a drooping tip, heavy white eyebrows, a round nose, and a beard that runs off down the valley. Seven moods, all in `sageSvg`: calm, gentle, pleased, proud, grumpy, furious (steam from the ears) and volcano (the hat blows off).

### Patch, Sage's familiar (a moth)

The first computer bug on record was a moth, taped into a logbook in 1947 with the note "first actual case of bug being found". Patch has cream wings with gold tips and red eyespots, flutters when something is found, and sleeps on sealed cards.

## The cards

Every Circle of the Realm is a tarot card. Card art is portrait, 2:3.75 (like a real tarot card), with a plain cream frame added in code.

| Circle | Discipline | Card | What's in the picture |
|---|---|---|---|
| 0 The Gate | Onboarding | The Fool | A tiny traveller with a bindle at a great locked stone gate, Patch leading the way |
| I The Market District | Debugging | The Merchant | Lantern-lit market stalls, scales that don't balance, potions with crooked price tags |
| II The Proving Grounds | Testing | Justice | A stone figure holding scales and a sword, sixty small clockwork mutants at its feet |
| III The Old Library | Refactoring | The Hermit | A hooded figure with a lantern in a tower of teetering scrolls |
| IV The Archive | Algorithms | Wheel of Fortune | A vast wheel of drawers and index cards turning in the dark |
| V The Forge | Machine coding | The Magician | A workbench with every tool laid out under an hourglass |
| VI The Furnace | Performance | The Chariot | A chariot pulled by two fire salamanders at full speed |
| VII The Mirror Halls | Concurrency | Temperance | One figure pouring light between two cups at the same moment |
| VIII The Vault | Databases | The Emperor | A vault door of a thousand tiny locked drawers, ledger on a throne |
| IX The Watchtower | Security | The Tower | A tall tower, one window wrong, a key in the wrong lock |
| X The Hall of Familiars | Working with AI | The High Priestess | A veiled figure between two pillars, a flock of glowing moths |
| XI The Observatory | System design | The Star | A star map where the stars are linked like a network diagram |
| XII The Night Watch | Incidents | The Moon | Two watchtowers under a full moon, a pager-like bell ringing |
| ✦ The Grand Trial | Full interview loop | The World | A wreath of every previous card's symbol, Sage and Patch at the centre |

The game uses the 1909 Rider–Waite–Smith deck by Pamela Colman Smith (public domain), recoloured to this palette: full colour for open Circles, dim pine for sealed ones. The original scans are in `tools/cards/`. The Observatory, the Night Watch and the Grand Trial stay face down.

## Credits

- Character design, world and art direction: Nidhi Iyer.
- Cards: Rider–Waite–Smith tarot (1909), illustrated by Pamela Colman Smith, public domain, via Wikimedia Commons.

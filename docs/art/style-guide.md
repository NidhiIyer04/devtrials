# DevTrials art style guide and prompt pack

Art direction by Nidhi Iyer. This file is the brief for every illustration in DevTrials, so the set looks like one world no matter which tool or artist makes it.

## The world in one line

A tarot gallery at night: illustrated cards in gold art-nouveau frames, hung in a candle-lit midnight hall, with a small wizard and a moth who live there.

## Illustration style (all character art)

- **Line:** hand-inked outlines, slightly uneven, thicker on the outside edge of a shape and thin inside. No vector-perfect strokes.
- **Colour:** flat, muted watercolour or gouache fills with a little paper texture showing through. Two or three tones per shape at most. Soft, not glossy.
- **Shapes:** chunky and stout. Big hats, big hands, small bodies. Readable as a silhouette at 64px.
- **Ground:** plain off-white background for characters (they get cut out and placed in the scene). Cards have their own painted backgrounds.
- **Light:** a single warm source (candle, spark, lantern). Gold highlights only where light hits.
- **Never:** 3D render look, glossy airbrush, anime eyes, photo-real faces, neon glow, wands, school robes, castles, house crests (keep clear of Harry Potter).

## Palette

| Role | Colour | Hex |
|---|---|---|
| Night (ground) | midnight navy | `#10142e` |
| Deep magic | tarot purple | `#3b1f4f` |
| Hat and robe | worn cornflower blue | `#3f5f9e` |
| Living things, success | emerald | `#2f7a5b` |
| Light, frames, proof | candle gold | `#d9a441` |
| Feather, warnings | rust | `#b5562f` |
| Paper, beards, wings | bone | `#efe6d2` |
| Ink | near-black | `#1a1622` |

## Characters

### Sage, the mentor

Sage is never he or she. Always "Sage" or they/them, in art notes, prompts and code.

- A small, stout wandering wizard, about the height of a gnome.
- A huge cloud of white beard and eyebrows that hides the face completely: no eyes, nose or mouth ever drawn. Expression comes from the hat, hands and posture.
- A tall, floppy, worn cornflower-blue pointed hat with a rust feather, and a purple hat band.
- Teal-blue travelling coat, brown boots, a long gnarled wooden staff taller than they are.
- A leather satchel stuffed with scrolls and one small green potion bottle.
- Their magic is a small curl of gold light that often takes the shape of `{ }` or `?`.

Poses needed (one character, same proportions in all):
1. `sage-idle`: leaning on the staff, hat tipped.
2. `sage-cast`: one hand raised, gold spark curling up (the proof moment).
3. `sage-point`: pointing to the side with the staff (giving a hint).
4. `sage-facepalm`: hand on hat brim, staff drooping (a regression).
5. `sage-cheer`: staff raised high, hat flying up off the beard (trial cleared).
6. `sage-read`: sitting cross-legged, reading a long unrolled scroll (idle / waiting).

### Patch, Sage's familiar (a moth)

The first computer bug on record was a moth, taped into a logbook in 1947 with the note "first actual case of bug being found". Patch is a nod to that.

- A small, round, fluffy moth, about the size of Sage's hand.
- Bone-white wings with faint gold vein lines that branch like a circuit diagram.
- Feathery antennae that glow gold at the tips.
- Big round dark eyes, curious and slightly smug. No mouth.
- Patch is drawn to light: it flutters toward hidden anomalies, and sits on Sage's hat when it's calm.

Poses: `patch-flutter`, `patch-perch` (on hat brim), `patch-found` (wings wide, antennae bright, hovering over something), `patch-sleep` (wings folded).

## The cards

Every Circle of the Realm is a tarot card. Card art is portrait, 2:3.75 (like a real tarot card), with the art-nouveau gold frame added in code, so generate the art without a frame or title.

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

Until the illustrated set is ready, the game uses the 1909 Rider–Waite–Smith deck by Pamela Colman Smith (public domain), recoloured to this palette. Replace a card by dropping a file with the same name into `public/art/cards/`.

## Prompt pack

Paste the **style block** at the start of every prompt, then one subject block. Generate at 1024×1024 for characters and 1024×1920 for cards. Keep the seed or style reference fixed once Sage looks right, so every pose matches.

**Style block**

> Hand-inked storybook illustration, slightly uneven ink outlines, flat muted gouache colour with light paper texture, chunky stout proportions, single warm light source, limited palette of midnight navy, tarot purple, worn cornflower blue, emerald, candle gold, rust and bone white. No 3D render, no gloss, no neon, no text.

**Sage, idle**

> A small stout wandering wizard the height of a gnome, a huge cloud of white beard and eyebrows completely hiding the face (no eyes, nose or mouth visible), tall floppy worn cornflower-blue pointed hat with a rust feather and purple band, teal-blue travelling coat, brown boots, leaning on a gnarled wooden staff taller than them, leather satchel stuffed with scrolls and a small green potion bottle. Plain off-white background, full body, three-quarter view.

**Sage, casting (the proof moment)**

> [Sage description above], one hand raised high, a small curl of gold light rising from the fingertips in the shape of curly braces { }, satchel swinging, hat brim lifting. Plain off-white background, full body.

For the other poses, swap the last sentence for the pose description in the Characters section.

**Patch**

> A small round fluffy moth the size of a hand, bone-white wings with faint gold vein lines branching like a circuit diagram, feathery antennae glowing gold at the tips, big round dark curious eyes, no mouth, [pose]. Plain off-white background.

**A card**

> Tarot card illustration without border or title, portrait 2:3.75, [what's in the picture from the table], midnight navy night sky, candle-gold highlights, flat muted gouache, hand-inked outlines.

## Using reference images

Reference pictures from the Pinterest board are for mood only. Don't feed one artist's piece in as an image reference to copy their character: describe the qualities you like in words (as above) so the result is DevTrials' own.

## Credits

- Character design, world and art direction: Nidhi Iyer.
- Placeholder cards: Rider–Waite–Smith tarot (1909), illustrated by Pamela Colman Smith, public domain, via Wikimedia Commons.

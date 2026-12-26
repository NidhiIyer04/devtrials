/** The Realm map: every Circle of the Order, where it sits, and what it teaches. */
export interface RealmNode {
  id: string;
  numeral: string;
  name: string;
  discipline: string;
  x: number;
  y: number;
  /** Trial codes playable here. Empty = sealed for a future season. */
  trials: string[];
  teaser: string;
  /** Its tarot card: the arcana it borrows and the art file in public/art/cards/. */
  card: string;
}

export const REALM: RealmNode[] = [
  { id: 'gate', numeral: '0', name: 'The Gate', discipline: 'Onboarding', x: 300, y: 905, trials: ['G1', 'G2', 'G3'], teaser: 'Every Trialist starts here. Learn to look, to prove, to predict.', card: 'The Fool' },
  { id: 'market', numeral: 'I', name: 'The Market District', discipline: 'Debugging', x: 300, y: 770, trials: ['01'], teaser: 'Shops, guilds and ledgers, all quietly broken.', card: 'The Merchant' },
  { id: 'proving', numeral: 'II', name: 'The Proving Grounds', discipline: 'Testing', x: 120, y: 640, trials: [], teaser: 'Sixty mutants. One test suite. Hold the wall.', card: 'Justice' },
  { id: 'library', numeral: 'III', name: 'The Old Library', discipline: 'Refactoring', x: 300, y: 625, trials: [], teaser: 'A 900-line scroll nobody dares to touch.', card: 'The Hermit' },
  { id: 'archive', numeral: 'IV', name: 'The Archive', discipline: 'Algorithms', x: 480, y: 640, trials: [], teaser: '100,000 spells and a registry that reads them one by one.', card: 'Wheel of Fortune' },
  { id: 'forge', numeral: 'V', name: 'The Forge', discipline: 'Machine coding', x: 195, y: 505, trials: [], teaser: 'Build under the hourglass. Then the requirements change.', card: 'The Magician' },
  { id: 'furnace', numeral: 'VI', name: 'The Furnace', discipline: 'Performance', x: 405, y: 505, trials: [], teaser: 'Festival day. A hundred times the traffic. Last year it fell at noon.', card: 'The Chariot' },
  { id: 'mirror', numeral: 'VII', name: 'The Mirror Halls', discipline: 'Concurrency', x: 75, y: 375, trials: [], teaser: 'Two customers. One potion. Both succeed.', card: 'Temperance' },
  { id: 'vault', numeral: 'VIII', name: 'The Vault', discipline: 'Databases', x: 225, y: 360, trials: [], teaser: 'Ten million accounts to migrate. Not one copper may be lost.', card: 'The Emperor' },
  { id: 'watchtower', numeral: 'IX', name: 'The Watchtower', discipline: 'Security', x: 375, y: 360, trials: [], teaser: 'Change /vault/41 to /vault/42 and see whose gold you get.', card: 'The Tower' },
  { id: 'familiars', numeral: 'X', name: 'The Hall of Familiars', discipline: 'Working with AI', x: 525, y: 375, trials: [], teaser: 'The familiar worked alone all night. 43 commits. Production is down.', card: 'The High Priestess' },
  { id: 'observatory', numeral: 'XI', name: 'The Observatory', discipline: 'System design', x: 195, y: 230, trials: [], teaser: 'Design the marketplace. Then watch a region burn.', card: 'The Star' },
  { id: 'nightwatch', numeral: 'XII', name: 'The Night Watch', discipline: 'Incidents', x: 405, y: 230, trials: [], teaser: '3 a.m. The pager screams. Stop the bleeding first.', card: 'The Moon' },
  { id: 'grand', numeral: 'XIII', name: 'The Grand Trial', discipline: 'The full interview loop', x: 300, y: 100, trials: [], teaser: 'Every discipline, one sitting. The title of Archon awaits.', card: 'The World' },
];

export const PATHS: [string, string][] = [
  ['gate', 'market'],
  ['market', 'proving'],
  ['market', 'library'],
  ['market', 'archive'],
  ['proving', 'forge'],
  ['library', 'forge'],
  ['library', 'furnace'],
  ['archive', 'furnace'],
  ['forge', 'mirror'],
  ['forge', 'vault'],
  ['furnace', 'watchtower'],
  ['furnace', 'familiars'],
  ['mirror', 'observatory'],
  ['vault', 'observatory'],
  ['watchtower', 'nightwatch'],
  ['familiars', 'nightwatch'],
  ['observatory', 'grand'],
  ['nightwatch', 'grand'],
];

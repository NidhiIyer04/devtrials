/**
 * The DevTrials 75: one curated list across everything a modern interview asks for.
 * A trial with a `play` code is built. The rest are planned, and the page says so.
 * The reasoning behind the list is in docs/interview-coverage.md.
 */

export type Loop = 'fde' | 'ai' | 'swe' | 'machine';

export interface ListedTrial {
  name: string;
  skill: string;
  /** The code that starts it, if it can be played today. */
  play?: string;
}

export interface Topic {
  name: string;
  why: string;
  /** Interview loops where this topic is likely to come up. */
  loops: Loop[];
  trials: ListedTrial[];
}

export const LOOPS: { id: Loop; name: string }[] = [
  { id: 'fde', name: 'Forward Deployed Engineer' },
  { id: 'ai', name: 'AI Engineer' },
  { id: 'swe', name: 'Software Engineer' },
  { id: 'machine', name: 'Machine coding' },
];

export const SEVENTY_FIVE: Topic[] = [
  {
    name: 'Git',
    why: 'Every job, every day',
    loops: ['fde', 'swe', 'machine'],
    trials: [
      { name: 'The Locked Gate', skill: 'Reading history: log and show', play: 'G1' },
      { name: 'The Tangled Merge', skill: 'Merge conflicts' },
      { name: 'The Wrong Branch', skill: 'Cherry-pick and reset' },
      { name: 'The Lost Commit', skill: 'Recovery with reflog' },
      { name: 'The Rune in the History', skill: 'Removing a leaked secret' },
      { name: 'The Night the Familiar Worked Alone', skill: 'Bisect and revert' },
    ],
  },
  {
    name: 'Debugging',
    why: "Someone else's code, on a clock",
    loops: ['fde', 'ai', 'swe', 'machine'],
    trials: [
      { name: 'The Lamplighter', skill: 'Off-by-one, prove then fix', play: 'G2' },
      { name: 'The Prediction', skill: 'Tracing code in your head', play: 'G3' },
      { name: 'The Potion Shop', skill: 'Several bugs, one codebase', play: '01' },
      { name: 'The Clocktower', skill: 'Dates and time zones' },
      { name: "The Courier's Tally", skill: 'Retries and idempotency' },
      { name: 'The Haunted Ledger', skill: 'A bug that hides when watched' },
    ],
  },
  {
    name: 'Testing and clean code',
    why: 'How you keep it working',
    loops: ['swe', 'machine'],
    trials: [
      { name: 'The Untested Bridge', skill: 'Characterisation tests' },
      { name: "The Liar's Suite", skill: 'Tests that prove nothing' },
      { name: 'The Flaky Familiar', skill: 'Flaky tests' },
      { name: 'The Mutant Horde', skill: 'Mutation testing' },
      { name: 'The Nine-Hundred-Line Scroll', skill: 'Safe refactoring' },
      { name: 'The Tangled Vines', skill: 'Circular dependencies' },
    ],
  },
  {
    name: 'Algorithms',
    why: 'The round that never left',
    loops: ['ai', 'swe', 'machine'],
    trials: [
      { name: 'The Spell Registry', skill: 'Hash maps' },
      { name: 'The Mirrored Runes', skill: 'Two pointers' },
      { name: "The Merchant's Window", skill: 'Sliding window' },
      { name: 'The Patient Ferryman', skill: 'Binary search on the answer' },
      { name: 'The Unclosed Spell', skill: 'Stacks' },
      { name: 'The Lantern Chain', skill: 'Linked lists' },
      { name: 'The Festival Calendar', skill: 'Intervals' },
      { name: 'The Ten Strongest', skill: 'Heaps' },
      { name: 'The Royal Bloodline', skill: 'Trees and recursion' },
      { name: 'The Flooded Tunnels', skill: 'Grids, BFS and DFS' },
      { name: "The Courier's Route", skill: 'Shortest paths' },
      { name: 'The Recipe Order', skill: 'Topological sort' },
      { name: 'Every Key on the Ring', skill: 'Backtracking' },
      { name: "The Thief's Satchel", skill: 'Dynamic programming' },
    ],
  },
  {
    name: 'Machine coding',
    why: 'Build it, then absorb new rules',
    loops: ['fde', 'machine'],
    trials: [
      { name: 'The Stables', skill: 'Parking lot' },
      { name: 'The Tavern Tab', skill: 'Splitwise' },
      { name: 'The City Gate', skill: 'Rate limiter' },
      { name: 'The Forgetful Cache', skill: 'LRU cache' },
    ],
  },
  {
    name: 'Concurrency',
    why: 'Two things at once',
    loops: ['machine'],
    trials: [
      { name: 'The Vanishing Inventory', skill: 'Race conditions' },
      { name: 'The Bridge of Two Carts', skill: 'Deadlock' },
      { name: 'The Bell That Rings Twice', skill: 'At-least-once messages' },
    ],
  },
  {
    name: 'Performance',
    why: 'Fast, and provably so',
    loops: ['swe'],
    trials: [
      { name: 'The Feast of Many Courses', skill: 'N+1 queries' },
      { name: 'The Bottomless Well', skill: 'Memory leaks' },
      { name: 'The Cache That Lies', skill: 'Cache invalidation' },
    ],
  },
  {
    name: 'SQL and data',
    why: 'Asked in almost any data role',
    loops: ['fde', 'ai'],
    trials: [
      { name: 'The Guild Report', skill: 'Joins and grouping' },
      { name: 'The Running Tally', skill: 'Window functions' },
      { name: 'The Slow Ledger', skill: 'Indexes and EXPLAIN' },
      { name: 'The Midnight Migration', skill: 'Zero-downtime schema change' },
    ],
  },
  {
    name: 'Web and APIs',
    why: 'What happens after Enter',
    loops: ['fde', 'swe'],
    trials: [
      { name: 'The Lost Address', skill: 'DNS, TLS and HTTP' },
      { name: "The Ambassador's Contract", skill: 'API design and versioning' },
      { name: 'The Flickering Window', skill: 'Front-end state and async' },
    ],
  },
  {
    name: 'Security',
    why: 'What you must never ship',
    loops: ['swe'],
    trials: [
      { name: 'Words at the Gate', skill: 'SQL injection' },
      { name: "The Neighbour's Vault", skill: 'Missing permission checks' },
      { name: 'The Poisoned Scroll', skill: 'Cross-site scripting' },
    ],
  },
  {
    name: 'System design',
    why: 'Draw it, then survive it',
    loops: ['fde', 'ai', 'swe', 'machine'],
    trials: [
      { name: 'Portal Keys', skill: 'URL shortener' },
      { name: 'The Royal Notice Board', skill: 'News feed' },
      { name: 'The Raven Post', skill: 'Chat system' },
      { name: "The Kingdom's Ledger", skill: 'Payments' },
      { name: 'Design Under Fire', skill: 'Surviving a region outage' },
    ],
  },
  {
    name: 'Working with AI',
    why: 'The newest round',
    loops: ['fde', 'ai', 'swe'],
    trials: [
      { name: 'Speak Precisely', skill: 'Prompting and specs' },
      { name: 'The Overconfident Familiar', skill: 'Reviewing AI code' },
      { name: 'The Silent Fix', skill: 'Catching AI shortcuts' },
      { name: 'The Shared Workbench', skill: 'AI-assisted coding round' },
    ],
  },
  {
    name: 'AI systems and ML',
    why: 'Build it, measure it, trust it',
    loops: ['fde', 'ai'],
    trials: [
      { name: "The Librarian's Wrong Answer", skill: 'RAG and retrieval' },
      { name: 'The Generous Judge', skill: 'Evals' },
      { name: 'The Familiar with Too Many Keys', skill: 'Agents and prompt injection' },
      { name: 'The Perfect Prophet', skill: 'Data leakage' },
      { name: 'The Rare Curse', skill: 'Precision, recall, imbalance' },
    ],
  },
  {
    name: 'Puzzles',
    why: 'Thinking out loud',
    loops: ['ai'],
    trials: [
      { name: 'Nine Coins', skill: 'Information and worst cases' },
      { name: 'The Falling Lanterns', skill: 'Optimal strategy' },
      { name: 'Three Doors', skill: 'Conditional probability' },
    ],
  },
  {
    name: 'Production and cloud',
    why: 'It works. Until it runs.',
    loops: ['fde'],
    trials: [
      { name: 'The 3 A.M. Page', skill: 'Incident response' },
      { name: 'The Bad Deploy', skill: 'Feature flags and rollback' },
      { name: 'It Works on Your Mountain', skill: 'Containers and deployment' },
    ],
  },
  {
    name: 'Customers and stories',
    why: 'Where offers are won',
    loops: ['fde', 'ai', 'swe', 'machine'],
    trials: [
      { name: 'The Guildmaster Wants Magic', skill: 'Decomposing a vague request' },
      { name: 'Telling Them No', skill: 'Hard conversations' },
      { name: 'Your Own Ledger', skill: 'Behavioural answers' },
    ],
  },
];

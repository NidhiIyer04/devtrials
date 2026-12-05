import type { DebugTrial, ExploreTrial, PredictTrial } from './types';

// ─────────────────────────────────────────────────────────────
// G1 · THE LOCKED GATE: navigation, hidden files, git history
// ─────────────────────────────────────────────────────────────

export const lockedGate: ExploreTrial = {
  id: 'gate-locked',
  code: 'G1',
  label: 'GATE_01',
  title: 'The Locked Gate',
  circle: 'Circle 0 · The Gate',
  kind: 'explore',
  difficulty: 'Initiate',
  skills: ['Navigation', 'Git history'],
  minutes: 5,
  dir: 'the-gate',
  brief: [
    'The Gate of the Order is sealed.',
    'The keeper left instructions somewhere. The keeper was not organized.',
    '',
    'Find the passphrase. Open the gate.',
  ],
  objectives: [
    { text: 'Read README.txt', check: 'read' },
    { text: 'Find all three parts of the passphrase', check: 'parts' },
    { text: 'unlock the gate', check: 'unlocked' },
  ],
  passphrase: 'prove before fixing',
  files: {
    'README.txt': [
      'THE GATE OF THE ORDER',
      '=====================',
      '',
      'The keeper sealed this gate with a passphrase in three parts.',
      'The keeper also has a famously terrible memory, so the parts are',
      'written down. Somewhere in this directory. Probably.',
      '',
      'Start with the keeper\'s journal.',
      '',
      'When you have all three parts, type:',
      '',
      '    unlock <part 1> <part 2> <part 3>',
      '',
    ].join('\n'),
    'keeper/journal.txt': [
      'THE KEEPER\'S JOURNAL',
      '',
      'Day 1 · Hid the first word inside the lantern.',
      '        Lanterns are for finding things. Very clever of me.',
      '',
      'Day 2 · Hid the second word in a file you can only see',
      '        if you ask to see ALL the files. Even the shy ones.',
      '',
      'Day 3 · Wrote the third word in notes.txt. Then panicked',
      '        and deleted it. Luckily, git never forgets anything.',
      '        Unluckily, neither do I. Wait, that\'s good.',
      '',
    ].join('\n'),
    'keeper/lantern.txt': [
      '        )',
      '       (_)',
      '      |===|',
      '      | * |    PART 1 of 3:  prove',
      '      |===|',
      '',
    ].join('\n'),
    '.whisper': [
      'PART 2 of 3:  before',
      '',
      '(Files whose names start with a dot are hidden. `ls -a` shows them.)',
      '',
    ].join('\n'),
  },
  commits: [
    {
      hash: 'a3f9c2e',
      date: 'Day 3, 23:58',
      message: 'Remove notes.txt (too obvious)',
      diff: [
        'diff --git a/notes.txt b/notes.txt',
        'deleted file mode 100644',
        '--- a/notes.txt',
        '+++ /dev/null',
        '@@ -1,3 +0,0 @@',
        '-PART 3 of 3:  fixing',
        '-',
        '-(Nothing committed to git is ever truly gone. Remember that at work.)',
      ].join('\n'),
    },
    {
      hash: '7b21d04',
      date: 'Day 3, 23:51',
      message: 'Add notes.txt',
      diff: [
        'diff --git a/notes.txt b/notes.txt',
        'new file mode 100644',
        '--- /dev/null',
        '+++ b/notes.txt',
        '@@ -0,0 +1,3 @@',
        '+PART 3 of 3:  fixing',
        '+',
        '+(Nothing committed to git is ever truly gone. Remember that at work.)',
      ].join('\n'),
    },
    {
      hash: '1c0ffee',
      date: 'Day 1, 08:00',
      message: 'Initial gate',
      diff: [
        'diff --git a/README.txt b/README.txt',
        'new file mode 100644',
        '(README.txt added. You have already read it.)',
      ].join('\n'),
    },
  ],
  hints: [
    { level: 'nudge', cost: 1, text: 'The journal in keeper/ explains where each word went. `cat keeper/journal.txt`' },
    { level: 'direction', cost: 3, text: 'Hidden files start with a dot. `ls -a` lists them.' },
    { level: 'concept', cost: 5, text: 'Deleted files live on in git history. `git log` lists commits; `git show <hash>` shows what a commit changed.' },
  ],
};

// ─────────────────────────────────────────────────────────────
// G2 · THE LAMPLIGHTER: prove a bug with a test, then fix it
// ─────────────────────────────────────────────────────────────

const lampsBuggy = `// The Lamplighter lights every lamp on the road to the Order.
// lightLamps(count) returns the numbers of the lamps that were lit, starting at 1.

function lightLamps(count) {
  const lit = [];
  for (let lamp = 1; lamp < count; lamp++) {
    lit.push(lamp);
  }
  return lit;
}

module.exports = { lightLamps };
`;

const lampsFixed = lampsBuggy.replace('lamp < count', 'lamp <= count');

export const lamplighter: DebugTrial = {
  id: 'gate-lamplighter',
  code: 'G2',
  label: 'GATE_02',
  title: 'The Lamplighter',
  circle: 'Circle 0 · The Gate',
  kind: 'debug',
  difficulty: 'Initiate',
  skills: ['Debugging', 'Testing'],
  minutes: 10,
  dir: 'lamplighter',
  brief: [
    'Ten lamps line the road to the Order.',
    'Every night, travellers report that the road is darker than it should be.',
    'The Lamplighter swears every single lamp gets lit.',
    '',
    'Rule of the Order: a fix only counts once a test proves the bug.',
    'Write a test that FAILS because of the bug. Then fix it. Then ship.',
  ],
  objectives: [
    { text: 'Read lamps.js', check: 'read' },
    { text: 'Write a test that fails because of the bug', check: 'proven' },
    { text: 'Fix lamps.js without breaking anything', check: 'fixed' },
    { text: 'ship it', check: 'shipped' },
  ],
  files: {
    'lamps.js': lampsBuggy,
    'tests/lamps.test.js': `const { lightLamps } = require('../lamps');

test('lights the first lamp', () => {
  expect(lightLamps(10)).toContain(1);
});

// Add your own test below. For example:
//
// test('lights every lamp', () => {
//   expect(lightLamps(10)).toHaveLength(???);
// });
`,
  },
  bugs: [
    {
      id: 'off-by-one',
      title: 'The last lamp is never lit',
      file: 'lamps.js',
      fixedContent: lampsFixed,
      explanation: '`lamp < count` stops one lamp early. Lamps are numbered 1 to count, so the loop needs `lamp <= count`. The classic off-by-one.',
    },
  ],
  sealedTests: `const { lightLamps } = require('../lamps');

test('[bug:off-by-one] lights all ten lamps', () => {
  const lit = lightLamps(10);
  expect(lit).toHaveLength(10);
  expect(lit).toContain(10);
});

test('[regression] an empty road lights no lamps', () => {
  expect(lightLamps(0)).toEqual([]);
});

test('[regression] lamps are lit in order, starting at 1', () => {
  expect(lightLamps(3)[0]).toBe(1);
});
`,
  clearAt: 1,
  requireProof: true,
  hints: [
    { level: 'nudge', cost: 1, text: 'Count the lamps that come back from lightLamps(10). Is it ten?' },
    { level: 'direction', cost: 3, text: 'Look at the loop condition. Which lamp numbers does it visit?' },
    { level: 'concept', cost: 5, text: 'An "off-by-one" error: a loop that runs one time too many or too few. Check < versus <=.' },
  ],
};

// ─────────────────────────────────────────────────────────────
// G3 · THE PREDICTION: read code like a machine
// ─────────────────────────────────────────────────────────────

export const prediction: PredictTrial = {
  id: 'gate-prediction',
  code: 'G3',
  label: 'GATE_03',
  title: 'The Prediction',
  circle: 'Circle 0 · The Gate',
  kind: 'predict',
  difficulty: 'Initiate',
  skills: ['Code reading'],
  minutes: 5,
  dir: 'prediction',
  brief: [
    'Debugging is mostly running code in your head.',
    'Read scroll.js. Predict exactly what it prints, line by line.',
    '',
    'Then type:  predict <line 1> | <line 2> | <line 3>',
    'Only after predicting may you run it.',
  ],
  objectives: [
    { text: 'Read scroll.js', check: 'read' },
    { text: 'predict its output', check: 'predicted' },
    { text: 'run scroll.js to check', check: 'ranScript' },
  ],
  scriptFile: 'scroll.js',
  expected: ['4', '22', '3'],
  files: {
    'scroll.js': `let total = 0;
for (let i = 0; i < 5; i++) {
  if (i % 2 === 0) continue;
  total += i;
}
console.log(total);

console.log("2" + 2);

console.log([1, 2, 3].map((n) => n * 2).length);
`,
  },
  hints: [
    { level: 'nudge', cost: 1, text: 'The loop skips even numbers. Which odd numbers are below 5?' },
    { level: 'direction', cost: 3, text: 'In JavaScript, a string plus a number makes a string.' },
    { level: 'concept', cost: 5, text: '.map() returns a new array of the same length as the original.' },
  ],
};

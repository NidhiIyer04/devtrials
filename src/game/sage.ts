/**
 * Sage: the voice of DevTrials. Sage has no gender (they/them, or just "Sage").
 *
 * Humour rules: roast the bug, never the person. Every line carries momentum.
 * Get warmer when the player struggles. Never mock not knowing something.
 * Sage is happy to be the punchline.
 *
 * Variety: every event has a bank of lines; the game never repeats a line until
 * the whole bank for that event has been used. {slots} are filled from live context.
 */

export type SageEvent =
  | 'firstVisit'
  | 'welcomeBack'
  | 'trialStart'
  | 'rereadFile'
  | 'unknownCommand'
  | 'askAnswer'
  | 'askGeneric'
  | 'testsAllPassNothingProven'
  | 'testsFailing'
  | 'regression'
  | 'bugProven'
  | 'bugFixed'
  | 'allFixed'
  | 'fluxExceeded'
  | 'timeout'
  | 'syntaxError'
  | 'idle'
  | 'struggling'
  | 'hint'
  | 'noHintsLeft'
  | 'noFocus'
  | 'shipPerfect'
  | 'shipCleared'
  | 'shipPartial'
  | 'shipNothing'
  | 'testDeleted'
  | 'predictFirst'
  | 'predictRight'
  | 'predictWrong'
  | 'unlockWrong'
  | 'unlockRight'
  | 'gitFound'
  | 'firstTestWritten'
  | 'resetFile'
  | 'reproduce'
  | 'logs';

export const SAGE_LINES: Record<SageEvent, string[]> = {
  firstVisit: [
    "Ah. A new Trialist. I'm Sage. I've been running since before your first commit, and I'll be watching every one of your keystrokes. Supportively. Mostly. Type `trials` to begin.",
    "Welcome to DevTrials. I'm Sage, process ID 1. I don't give answers, but I give excellent commentary. Type `trials` to see what's broken today.",
  ],
  welcomeBack: [
    'You came back. The bugs were hoping you wouldn\'t. Let\'s disappoint them.',
    'Welcome back. Your code waited patiently. Unlike the bugs, which have been multiplying.',
    'Ah, you return. I kept your seat warm. Well, I kept a log of it. Same thing, for a process.',
    'Back again? Good. The trials missed you. The Ledger definitely did.',
    "There you are. I've been running in the background, which is what I always do, but it felt more meaningful today.",
  ],
  trialStart: [
    "New trial. Nobody will tell you what's wrong. That's the fun part. Start with `brief`, then poke around.",
    "Fresh codebase, fresh mysteries. Read before you edit. It's a radical technique, but it works.",
    "Here we go. Remember: the bug doesn't know you're coming. Use that.",
    "Somewhere in here, something is lying. Your job is to catch it in the act. Try `ls` to look around.",
    'A new trial. Investigate first, fix second. Every senior engineer learned that the hard way. You get to learn it the cheap way.',
  ],
  rereadFile: [
    "{file} again? That's visit number {count}. It's starting to recognise you.",
    "Opening {file} for the {nth} time. Either it's very interesting or something in it is very wrong. Possibly both.",
    "{file}, visit {count}. You keep coming back. That's not obsession, that's instinct. Follow it.",
    'Back in {file}. Rereading is underrated. Bugs hide in lines you skimmed the first time.',
  ],
  unknownCommand: [
    "'{cmd}' isn't a command I know. And I know a lot of commands. Try `help`.",
    "I've been running for decades and never heard of '{cmd}'. `help` lists the ones that exist.",
    "'{cmd}'? Bold. Not real, but bold. `help` has the real ones.",
    'Typo, or invention? Either way, `{cmd}` does nothing here. Try `help`.',
  ],
  askAnswer: [
    'Nice try. If I gave you the answer, the Ledger would call it cheating and I\'d have to report myself. `hint` exists, though.',
    "The answer? I'm a sage, not a search engine. But here's a free tip: the logs know more than they're letting on.",
    "If I told you, you'd learn nothing and I'd be out of a job. I've had this job for 41 years. Try `hint`.",
    'Answers are for exams. This is a trial. Different energy. Go reproduce something.',
    "Sweet of you to ask. No. But you're closer than you think. What did the last test run tell you?",
  ],
  askGeneric: [
    "Good question. I won't answer it directly, but I'll say this: the code always tells the truth. Comments, not so much.",
    "Hmm. Have you tried reproducing the problem? Real engineers reproduce before they theorize. Then they theorize anyway.",
    "I'm a process, not an oracle. But processes notice things. I notice you haven't run the tests in a while.",
    'Ask the code. It answers every question, if you run it the right way.',
    "My wisdom, summarised: read it, run it, prove it, fix it. In that order. You'd be amazed how many people skip to step four.",
  ],
  testsAllPassNothingProven: [
    'Everything passes. Lovely. Suspicious, but lovely. Passing tests only prove what they test.',
    "All green! Which means your tests don't know about the bug yet. Teach them.",
    'All tests pass and the shop is still broken. That\'s the most dangerous kind of green. Write a test that catches something.',
  ],
  testsFailing: [
    '{failed} failing. Failing tests are good news, actually. They\'re the bug confessing.',
    'Red tests! Excellent. A failing test is a bug that finally got caught on camera.',
    '{failed} failures. Read the error messages slowly. They\'re trying to help, in their grumpy way.',
    "Some tests fail. Don't panic: you've just learned something. Now find out why.",
  ],
  regression: [
    'You fixed one thing and broke another. Congratulations, you are officially a software engineer. Check the regression list.',
    'A regression! The code worked before you touched it. Not your fault. Well, slightly your fault. Look at what changed.',
    'Something that used to work now doesn\'t. That\'s a regression, and it\'s exactly why hidden checks exist. `diff` shows what you changed.',
    'Fixed a bug, made a new one. The circle of life. Let\'s break the circle.',
  ],
  bugProven: [
    'There it is! A test that fails because of a real bug. That\'s proof, not a hunch. The Ledger has written your name in slightly bigger letters.',
    "Bug proven. You didn't just find it, you caught it on tape. Now fix it and watch your test turn green.",
    'Proven! Your test fails for exactly the right reason. That\'s the hardest part. The fix is usually the easy bit.',
    "You've proven a bug. I'd clap, but I'm a process. Imagine a very enthusiastic log line.",
  ],
  bugFixed: [
    "Fixed. And nothing else broke. That's the whole job, really.",
    'That one\'s fixed. Somewhere, a shopkeeper just exhaled.',
    'Fix confirmed by the sealed checks. Smooth. Next one?',
    'Clean fix. I checked. I always check.',
  ],
  allFixed: [
    "Everything I know about is fixed. Run a final check if you like, then `ship`. You've earned it.",
    'All known bugs fixed, no regressions. If you ship now, I might even say something nice.',
  ],
  fluxExceeded: [
    'Your code burned through its whole Flux budget. Infinite loop, or a very ambitious algorithm? I stopped it before it melted anything.',
    "Flux overload! That loop was going to run until the heat death of the browser. I've stopped it. Check your loop's exit condition.",
    'Ran out of Flux. Something is looping and not stopping. Loops need a way out, same as meetings.',
  ],
  timeout: [
    "Your code was still running after several seconds. It's been running since the Bronze Age. I've stopped it for you.",
    'Timed out. I waited. I\'m very patient. The timer is not.',
  ],
  syntaxError: [
    "Syntax error. The parser has questions. It's pointing at {where}.",
    "The code doesn't parse. Happens to everyone. Even me, and I'm mostly parser. Check {where}.",
    'A syntax error at {where}. Usually a missing bracket. Brackets are like socks: they come in pairs and one always goes missing.',
  ],
  idle: [
    "Still here? I've been running for 41 years, I can wait. The trial clock is younger and less patient. What does `logs` say?",
    'Quiet moment. Good time to re-read the brief. Or the code. Or both. I hear both is popular.',
    "Stuck? Totally normal. Try reproducing something, even something you're sure works. Surprises live there.",
    "Thinking is allowed. Encouraged, even. But if you're stuck, `hint` costs only a little Focus.",
  ],
  struggling: [
    "Okay. Deep breath. Bugs this sneaky have fooled people with twenty years' experience. Let's go back to what we know is true: run `reproduce` on one case, slowly.",
    "This one is fighting back. That's fine. Every bug you struggle with is one you'll recognise instantly next time. Want a `hint`? No shame in it.",
    "You're doing the hard part right now. Stuck means you're at the edge of what you know, which is exactly where learning happens. Try `hint` if you'd like a nudge.",
  ],
  hint: [
    'Fine. A hint. Don\'t tell anyone I\'m this generous.',
    'A hint, delivered with great theatrical reluctance:',
    "Here's a nudge. Not the answer. Never the answer.",
    'Hint incoming. Spend it wisely:',
  ],
  noHintsLeft: [
    "That's every hint I have. The rest is you. And honestly, you're better at this than you think.",
    "I'm all out of hints. Which means you have everything you need. Go look again.",
  ],
  noFocus: [
    'Not enough Focus left for that hint. You\'ll have to rely on your own brilliance. It\'s there, I\'ve seen it.',
  ],
  shipPerfect: [
    '…Flawless. I\'m logging this at level `WOW`, which I just invented.',
    'Every bug found, proven and fixed. No regressions. I\'ve watched thousands of Trialists. Write this one down.',
    'Perfect run. I would say "acceptable", but that would be a lie, and I don\'t lie in the Ledger.',
  ],
  shipCleared: [
    'Shipped, and the trial is cleared. A few loose ends, but the shop survives. Well done.',
    'Cleared! Not every mystery solved, but the important ones. Check the report for what got away.',
    'Trial cleared. The owner is counting the chest again, this time smiling.',
  ],
  shipPartial: [
    'Shipped, but not cleared. Some bugs escaped. They always come back, so you\'ll get another shot. Read the report.',
    "Not quite there. You found some of it, and the report shows the rest. Come back and finish the job. I'll be here. I'm always here.",
    "Close, but the trial isn't cleared yet. Look at what the report says got away, then try again.",
  ],
  shipNothing: [
    'You shipped… everything exactly as broken as you found it. Brave. Let\'s call that a reconnaissance mission. Try again.',
    'Shipped with nothing fixed. A bold strategy. The report will show you where to look. Run it back.',
  ],
  testDeleted: [
    'Deleting the witness? Bold. The crime\'s still there, though, and now nobody can testify.',
    "A test vanished. Tests don't usually walk off on their own. If it was in your way, the bug probably likes you.",
  ],
  predictFirst: [
    "Predict first. Running it first is like reading the last page of a mystery. Allowed, but you'll learn nothing.",
    'Not yet! `predict` first. The whole point is to be the machine before you ask the machine.',
  ],
  predictRight: [
    'Exactly right. You just ran that code in your head. That\'s the skill underneath all debugging.',
    'Correct, line for line. Your mental model of JavaScript is in good shape. JavaScript\'s mental model of itself, less so.',
  ],
  predictWrong: [
    "Not quite. Lines that don't match are marked. JavaScript has fooled people for 30 years, so you're in excellent company. Read it again, slower.",
    'Close, but the machine disagrees on some lines. Trace them by hand, one variable at a time.',
  ],
  unlockWrong: [
    "The gate doesn't budge. It's a very particular gate. Check you have all three parts, in order.",
    'Nope. The gate rattles politely. Re-read the journal. The keeper was disorganised, not unhelpful.',
  ],
  unlockRight: [
    'The gate swings open. "Prove before fixing." Remember those words. They\'re the whole Order, really.',
  ],
  gitFound: [
    'Digging through git history. Excellent instinct. Nothing committed is ever truly gone, which is great for you and terrible for anyone who commits passwords.',
    '`git show`. Reading history to understand the present. You\'re going to be very good at legacy code.',
  ],
  firstTestWritten: [
    "You wrote a test before fixing anything. I'm not crying, I'm a process. But if I could.",
    'A new test! Run it with `run tests`. If it fails for the right reason, you\'ve proven something.',
    "A new test file. Now make it fail. Yes, fail. A test that fails because of the bug is worth more than ten that pass.",
  ],
  resetFile: [
    '{file} restored to how you found it. Sometimes the bravest edit is the undo.',
    'Back to the original {file}. A fresh start. Fresh starts are underrated.',
  ],
  reproduce: [
    'Reproducing. The single most underrated move in debugging.',
    "Let's see it happen with our own eyes.",
    'Replaying it with your current code. Watch the numbers.',
  ],
  logs: [
    'The ledger. Customers complain in very specific ways. Specific is useful.',
    'Logs: the diary every system keeps and nobody reads. Except you, apparently. Good.',
  ],
};

export type SeenStore = Partial<Record<SageEvent, number[]>>;

/** Picks a line the player hasn't heard yet (until the bank runs out), filling {slots}. */
export function sageLine(event: SageEvent, seen: SeenStore, slots: Record<string, string | number> = {}): string {
  const bank = SAGE_LINES[event];
  let used = seen[event] ?? [];
  if (used.length >= bank.length) used = [];
  const fresh = bank.map((_, i) => i).filter((i) => !used.includes(i));
  const index = fresh[Math.floor(Math.random() * fresh.length)];
  seen[event] = [...used, index];
  return bank[index].replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = slots[key];
    if (value === undefined) return `{${key}}`;
    if (key === 'nth' && typeof value === 'number') return ordinal(value);
    return String(value);
  });
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/**
 * Sage: the voice of DevTrials. Sage has no gender (they/them, or just "Sage").
 *
 * Humour rules: roast the bug, never the person. Every line carries momentum.
 * Get warmer when the player struggles. Never mock not knowing something.
 * Sage is happy to be the punchline.
 *
 * Temper: Sage gets angry, sometimes volcanically, but only ever AT THE BUG. An angry
 * line must still tell the player what to do next, and a stuck player never gets one.
 *
 * Variety: every event has a bank of lines; the game never repeats a line until
 * the whole bank for that event has been used. {slots} are filled from live context.
 */

/** How Sage feels, which decides how Sage is drawn. */
export type Mood = 'calm' | 'gentle' | 'pleased' | 'proud' | 'grumpy' | 'furious' | 'volcano';

export type SageEvent =
  | 'firstVisit'
  | 'welcomeBack'
  | 'climb'
  | 'trialStart'
  | 'rereadFile'
  | 'unknownCommand'
  | 'askAnswer'
  | 'askGeneric'
  | 'testsAllPassNothingProven'
  | 'testsFailing'
  | 'regression'
  | 'regressionAgain'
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
  | 'shipUnproven'
  | 'shipEscaped'
  | 'shipRegression'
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

/** Events that change Sage's face. Anything not listed is calm. */
const MOODS: Partial<Record<SageEvent, Mood>> = {
  welcomeBack: 'pleased',
  rereadFile: 'pleased',
  gitFound: 'pleased',
  bugFixed: 'pleased',
  unlockRight: 'proud',
  firstTestWritten: 'pleased',
  resetFile: 'pleased',
  bugProven: 'proud',
  allFixed: 'proud',
  predictRight: 'proud',
  shipPerfect: 'proud',
  shipCleared: 'proud',
  syntaxError: 'grumpy',
  predictWrong: 'grumpy',
  unlockWrong: 'grumpy',
  testDeleted: 'grumpy',
  predictFirst: 'grumpy',
  shipUnproven: 'grumpy',
  regression: 'furious',
  fluxExceeded: 'furious',
  timeout: 'furious',
  regressionAgain: 'volcano',
  shipEscaped: 'volcano',
  shipRegression: 'volcano',
  shipNothing: 'volcano',
  idle: 'gentle',
  struggling: 'gentle',
  noHintsLeft: 'gentle',
  noFocus: 'gentle',
};

export const isAngry = (m: Mood) => m === 'grumpy' || m === 'furious' || m === 'volcano';

/** Sage's mood for an event. Someone who is stuck gets kindness instead of a temper. */
export function moodFor(event: SageEvent, stuck = false): Mood {
  const mood = MOODS[event] ?? 'calm';
  return stuck && isAngry(mood) ? 'gentle' : mood;
}

export const SAGE_LINES: Record<SageEvent, string[]> = {
  firstVisit: [
    "Ah. A new Trialist. I'm Sage. Yes, the mountain. Start at the Gate, and wipe your feet, that's my beard.",
    "Welcome to DevTrials. I'm Sage. I don't give answers, but I give excellent commentary. The Gate is down by my chin hairs. Begin there.",
  ],
  welcomeBack: [
    "You came back. The bugs were hoping you wouldn't. Let's disappoint them.",
    "Welcome back. Your code waited patiently. Unlike the bugs, which have been multiplying.",
    "Ah, you return. I kept your place. I'm a mountain. Keeping places is most of what I do.",
    "Back again? Good. The trials missed you. The beard definitely did.",
    "There you are. I didn't move the whole time you were gone. I want you to know that was on purpose.",
  ],
  climb: [
    "You are here. I can feel you walking, you know.",
    "Mind the tangles. I've lost whole expeditions in there.",
    "Pick a card. The dim ones are still asleep, and so is the moth on top of them.",
    "Lovely view from up here. Mostly of you, avoiding the next trial.",
    "Keep climbing. The air gets thinner, the bugs get fatter.",
    "That tickles. Carry on.",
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
    "Nice try. If I gave you the answer I'd have to report myself. `hint` exists, though.",
    "The answer? I'm a sage, not a search engine. But here's a free tip: the logs know more than they're letting on.",
    "If I told you, you'd learn nothing and I'd be just another talking mountain. Try `hint`.",
    "Answers are for exams. This is a trial. Different energy. Go reproduce something.",
    "Sweet of you to ask. No. But you're closer than you think. What did the last test run tell you?",
  ],
  askGeneric: [
    "Good question. I won't answer it directly, but I'll say this: the code always tells the truth. Comments, not so much.",
    "Hmm. Have you tried reproducing the problem? Real engineers reproduce before they theorize. Then they theorize anyway.",
    "I'm a mountain, not an oracle. But mountains notice things. I notice the logs haven't been read enough.",
    "Ask the code. It answers every question, if you run it the right way.",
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
    "That WORKED. It was working and it was HAPPY. Something you changed broke it. `diff`. Now.",
    "A REGRESSION. In my BEARD. The fix is fine, the blast radius is not. Look at what you changed with `diff`.",
    "Steam is coming out of my ears and I want you to know it is about the BUG. Something that used to work doesn't. Find the line.",
    "You squashed one bug and it landed on something that WORKED. One character is usually all it takes. Check `diff`.",
  ],
  regressionAgain: [
    "I'm not angry AT you. I'm angry NEAR you. Put it back, then fix the bug without it.",
    "MY HAT. That was my GOOD HAT. Undo the last change, run the tests, then try a smaller one.",
    "TWICE. The bug is laughing. I can HEAR it. Change one thing, run the tests, and wipe the smile off its face.",
    "I have been dormant for three hundred years and THIS is what wakes me. Smaller step. Run the tests. We get it this time.",
  ],
  bugProven: [
    "THERE it is. Caught on tape. Now go and fix it.",
    "Proven! Your test fails for exactly the right reason. That's the hardest part. The fix is usually the easy bit.",
    "You didn't guess. You caught it in the act, with a witness. I may need to sit down, and I am already sitting.",
    "That bug has been hiding since before you opened the file. Not any more. Now fix it and watch your test turn green.",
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
    "That loop was going to run until I ERODED. I've stopped it. Check how it's supposed to end.",
    "Flux overload! Something is going round and round and has NO intention of stopping. Loops need a way out, same as meetings.",
    "Your code ate its entire Flux budget and asked for SECONDS. Find the loop that never finishes.",
  ],
  timeout: [
    "Still running. STILL running. I've watched glaciers finish sooner. I stopped it: look for a loop with no exit.",
    "Timed out. I'm patient. I'm a MOUNTAIN. And even I couldn't wait for that. Find what never ends.",
  ],
  syntaxError: [
    "It doesn't even PARSE. The parser is pointing at {where} and it is not being polite about it.",
    "A syntax error at {where}. Usually a missing bracket. Brackets are like socks: they come in pairs and one always runs away.",
    "Hmph. {where}. The computer got that far and gave up. Something there is missing its other half.",
  ],
  idle: [
    "Still here? So am I. It's my best quality. What does `logs` say?",
    "Quiet moment. Good time to re-read the brief. Or the code. Or both. I hear both is popular.",
    "Stuck? Totally normal. Try reproducing something, even something you're sure works. Surprises live there.",
    "Thinking is allowed. Encouraged, even. But if you're stuck, `hint` costs only a little Focus.",
  ],
  struggling: [
    "Sit down. This one fools everybody. Want a `hint`? It costs a little Focus and no dignity.",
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
  shipUnproven: [
    "Fixed, and not ONE witness. How do we know it was the bug and not luck? Write the test that proves it, then ship again.",
    "It works. Says who? I want a test that failed on the broken code. Add it and ship again, you're nearly there.",
  ],
  shipEscaped: [
    "{escaped} walked out the front door. They WAVED at me. Get back in there, we're catching them.",
    "{escaped} got away, and I saw which way they went. It's in the report. Go GET them.",
    "{escaped} escaped! I could have stopped them, if I had LEGS. You have legs. Read the report and go.",
  ],
  shipRegression: [
    "You shipped something that used to WORK and now DOESN'T. The customers will find it by lunch. Put it back, then ship again.",
    "It was fine yesterday! FINE! The report names exactly what broke. Repair that first, the rest is easy.",
  ],
  shipNothing: [
    "You shipped it EXACTLY as broken as you found it. Fine. FINE. We call that reconnaissance. The report shows where to look.",
    "Every single bug is still in there. They threw a PARTY. The report has the guest list. Go and ruin it.",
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
    "That is not what it prints. Read it slower. One variable at a time.",
    "No. And I KNOW why you thought so. JavaScript has been doing this to people for thirty years. Trace it by hand.",
  ],
  unlockWrong: [
    "The gate doesn't budge. It's a very particular gate. All three parts, in order.",
    "No. The gate rattled at me. Re-read the journal: the keeper was disorganised, not unhelpful.",
  ],
  unlockRight: [
    "The gate swings open. \"Prove before fixing.\" Remember those words. They're the whole climb, really.",
  ],
  gitFound: [
    'Digging through git history. Excellent instinct. Nothing committed is ever truly gone, which is great for you and terrible for anyone who commits passwords.',
    '`git show`. Reading history to understand the present. You\'re going to be very good at legacy code.',
  ],
  firstTestWritten: [
    "You wrote a test before fixing anything. That's not a tear, it's meltwater.",
    "A new test! Run it with `run tests`. If it fails for the right reason, you've proven something.",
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

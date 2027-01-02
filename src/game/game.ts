import { buildEvaluationJobs, changeSize, grade, judge, lineDiff, playerTestFiles, type Verdict } from '../engine/evaluate';
import { runInWorker } from '../engine/runner';
import { isTestFile } from '../engine/paths';
import { DEFAULT_AETHER_BUDGET, DEFAULT_FLUX_BUDGET, type FileMap, type Job } from '../engine/types';
import { COMING_SOON, TRIALS, findTrial } from '../trials';
import type { DebugTrial, ExploreTrial, ObjectiveCheck, PredictTrial, TrialDef } from '../trials/types';
import { BADGES, GATE_TRIALS, cleanName, deservedBadges, rankTitle, type Profile } from './profile';
import { moodFor, sageLine, type Mood, type SageEvent } from './sage';
import {
  computeStreak,
  dayKey,
  exportState,
  importState,
  loadState,
  newProgress,
  saveState,
  type GameState,
  type Report,
  type TrialProgress,
} from './state';

export type LineKind = 'cmd' | 'out' | 'dim' | 'ok' | 'err' | 'warn' | 'sage' | 'title' | 'accent' | 'banner' | 'code';

export interface Line {
  id: number;
  kind: LineKind;
  text: string;
}

export type Screen = 'title' | 'map' | 'seventy' | 'trial' | 'profile' | 'board';

/** Someone else's profile: from a link they shared, or a player on the leaderboard. */
export type Visiting = { kind: 'link'; profile: Profile | null } | { kind: 'player'; login: string };

export interface Toast {
  id: number;
  kind: 'proven' | 'fixed' | 'regression' | 'cleared' | 'rank' | 'info' | 'unlock' | 'streak' | 'badge';
  title: string;
  text: string;
}

export interface Hooks {
  download?: (filename: string, content: string) => void;
  pickFile?: () => Promise<string | null>;
}

interface CommandDef {
  usage: string;
  help: string;
  kinds?: TrialDef['kind'][];
  run: (args: string[], raw: string) => void | Promise<void>;
}

const MAX_LINES = 1500;
const IDLE_MS = 4 * 60 * 1000;
/** Runs without progress before Sage stops shouting and starts helping. */
const STUCK_AFTER = 4;

export function fmtTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const NUMBERS = ['No', 'One', 'Two', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT'];
const countBugs = (n: number) => `${NUMBERS[n] ?? n} ${n === 1 ? 'bug' : 'bugs'}`;

const fmtNum = (n: number) => n.toLocaleString('en-US');

function bar(ratio: number, width = 10): string {
  const filled = Math.round(Math.max(0, Math.min(1, ratio)) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function signal(ratio: number): string {
  if (ratio >= 0.9) return 'Strong';
  if (ratio >= 0.6) return 'Solid';
  if (ratio >= 0.3) return 'Developing';
  return 'Not yet';
}

const countTests = (src: string) => (src.match(/\b(?:test|it)\s*\(/g) ?? []).length;

export class Game {
  state: GameState;
  lines: Line[] = [];
  busy = false;
  screen: Screen = 'title';
  /** File shown in the code panel, and the tabs open beside it. */
  activeFile: string | null = null;
  openTabs: string[] = [];
  toasts: Toast[] = [];
  /** A report to show on the results screen. */
  results: Report | null = null;
  /** The proof moment: set when a test proves a new hidden bug, cleared by the UI. */
  reveal: { number: number; witness: string; at: number } | null = null;
  /** Bumped when Sage speaks, so the UI can animate. */
  sageBeat = 0;
  sageSays = '';
  /** How Sage feels about it, so the art can pick a face. */
  sageMood: Mood = 'calm';
  /** The other big moment: something that worked is broken again. Cleared by the UI. */
  eruption: { broke: string; count: number; at: number } | null = null;
  history: string[] = [];
  hooks: Hooks = {};

  /** Whose profile is open. Null means the player's own. */
  visiting: Visiting | null = null;
  private nextLineId = 1;
  private nextToastId = 1;
  private listeners = new Set<() => void>();
  private version = 0;
  private segmentStart = Date.now();
  private lastCommandAt = Date.now();
  private idleNotified = false;
  private failStreak = 0;
  private strugglingShown = false;
  private commands: Record<string, CommandDef>;

  constructor() {
    this.state = loadState();
    this.commands = this.buildCommands();
    this.state.visits += 1;
    this.awardBadges(true);
    this.greet();
    this.persist();
  }

  // ───────────── store plumbing ─────────────

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getVersion = () => this.version;

  private emit() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  private persist() {
    this.foldTime();
    saveState(this.state);
    this.emit();
  }

  /** Adds active time since the last fold to the current trial's clock. */
  foldTime() {
    const now = Date.now();
    const p = this.progress;
    if (p && !p.report) p.elapsedMs += now - this.segmentStart;
    this.segmentStart = now;
  }

  pauseClock() {
    this.persist();
  }

  resumeClock() {
    this.segmentStart = Date.now();
  }

  get trial(): TrialDef | null {
    return this.state.activeTrial ? (findTrial(this.state.activeTrial) ?? null) : null;
  }

  get progress(): TrialProgress | null {
    const t = this.state.activeTrial;
    return t ? (this.state.progress[t] ?? null) : null;
  }

  elapsed(): number {
    const p = this.progress;
    if (!p) return 0;
    return p.report ? p.elapsedMs : p.elapsedMs + (Date.now() - this.segmentStart);
  }

  prompt(): string {
    const t = this.trial;
    return `trialist@devtrials:~${t ? `/${t.dir}` : ''}$`;
  }

  // ───────────── output ─────────────

  print(text: string, kind: LineKind = 'out') {
    for (const line of text.split('\n')) this.lines.push({ id: this.nextLineId++, kind, text: line });
    if (this.lines.length > MAX_LINES) this.lines.splice(0, this.lines.length - MAX_LINES);
  }

  /** Prints and re-renders immediately (for UI-originated output). */
  printNow(text: string, kind: LineKind = 'out') {
    this.print(text, kind);
    this.emit();
  }

  blank() {
    this.print('', 'out');
  }

  sage(event: SageEvent, slots: Record<string, string | number> = {}) {
    const text = sageLine(event, this.state.sageSeen, slots);
    this.sageSays = text;
    this.sageMood = moodFor(event, this.failStreak >= STUCK_AFTER);
    this.sageBeat++;
    this.print(`[sage] ${text}`, 'sage');
  }

  private event(text: string) {
    const p = this.progress;
    if (!p) return;
    this.foldTime();
    p.events.push({ t: p.elapsedMs, text });
  }

  // ───────────── lifecycle ─────────────

  private greet() {
    this.print('DevTrials console · type `help` for every command.', 'dim');
    if (this.state.visits <= 1) {
      this.sage('firstVisit');
    } else {
      this.sage('welcomeBack');
    }
    const t = this.trial;
    if (t) {
      this.print(`Resuming ${t.label} · ${t.title}. Type \`brief\` to re-read the brief, or \`trials\` to choose another.`, 'dim');
    } else {
      this.print('Type `trials` to see the trials, or `help` for every command.', 'dim');
    }
  }

  tick() {
    // Called every few seconds by the UI.
    const t = this.trial;
    const p = this.progress;
    if (t && p && !p.report && !this.busy && !this.idleNotified && Date.now() - this.lastCommandAt > IDLE_MS) {
      this.idleNotified = true;
      this.sage('idle');
      this.emit();
    }
  }

  // ───────────── command execution ─────────────

  async execute(raw: string) {
    const input = raw.trim();
    this.print(`${this.prompt()} ${input}`, 'cmd');
    if (!input) {
      this.emit();
      return;
    }
    this.history.push(input);
    this.lastCommandAt = Date.now();
    this.idleNotified = false;
    const p = this.progress;
    if (p) p.commands += 1;

    const [name, ...args] = input.split(/\s+/);
    const key = name.toLowerCase();
    const cmd = this.commands[key];
    if (!cmd) {
      this.sage('unknownCommand', { cmd: name });
    } else if (cmd.kinds && (!this.trial || !cmd.kinds.includes(this.trial.kind))) {
      this.print(
        this.trial
          ? `\`${key}\` isn't used in this trial.`
          : `\`${key}\` works inside a trial. Type \`trials\` to pick one.`,
        'warn',
      );
    } else {
      this.busy = true;
      this.emit();
      try {
        await cmd.run(args, input.slice(name.length).trim());
      } catch (e) {
        this.print(`Something went wrong inside DevTrials itself: ${e instanceof Error ? e.message : String(e)}`, 'err');
      } finally {
        this.busy = false;
      }
    }
    this.persist();
  }

  completions(partial: string): string[] {
    const parts = partial.split(/\s+/);
    if (parts.length <= 1) {
      return Object.keys(this.commands).filter((c) => c.startsWith(parts[0].toLowerCase()));
    }
    const last = parts[parts.length - 1];
    const p = this.progress;
    const t = this.trial;
    const cmd = parts[0].toLowerCase();
    let pool: string[] = [];
    if (['cat', 'read', 'less', 'edit', 'open', 'vim', 'nano', 'code', 'rm', 'reset', 'diff', 'run', 'node'].includes(cmd) && p) pool = Object.keys(p.files);
    if (cmd === 'start') pool = TRIALS.map((x) => x.code);
    if (cmd === 'reproduce' && t?.kind === 'debug') pool = Object.keys(t.scenarios ?? {});
    if (cmd === 'inspect' && t?.kind === 'debug') pool = Object.keys(t.inspect ?? {});
    if (cmd === 'git') pool = ['log', 'show'];
    return pool.filter((x) => x.startsWith(last));
  }

  // ───────────── helpers ─────────────

  private requireTrial(): { t: TrialDef; p: TrialProgress } | null {
    const t = this.trial;
    const p = this.progress;
    if (!t || !p) {
      this.print('You are not in a trial. Type `trials` to pick one.', 'warn');
      return null;
    }
    return { t, p };
  }

  /** Accepts "inventory.js", "./inventory.js", "~/potion-shop/inventory.js", etc. */
  private resolve(input: string | undefined): string | null {
    if (!input) return null;
    const t = this.trial;
    let path = input.replace(/\\/g, '/').replace(/^~\//, '').replace(/^\.\//, '');
    if (t && path.startsWith(`${t.dir}/`)) path = path.slice(t.dir.length + 1);
    return path.replace(/\/+$/, '');
  }

  objectiveDone(check: ObjectiveCheck, t: TrialDef, p: TrialProgress): boolean {
    switch (check) {
      case 'read':
        return Object.keys(p.opened).some((k) => !k.includes(':'));
      case 'reproduce':
        return p.reproduced > 0;
      case 'proven':
        return p.proven.length > 0;
      case 'fixed':
        return p.fixed.length > 0 && p.regressions.length === 0;
      case 'shipped':
        return Boolean(p.report);
      case 'parts':
        return Boolean(p.opened['keeper/lantern.txt'] && p.opened['.whisper'] && (p.opened['git:a3f9c2e'] || p.opened['git:7b21d04'])) || Boolean(p.unlocked);
      case 'unlocked':
        return Boolean(p.unlocked);
      case 'predicted':
        return Boolean(p.predicted);
      case 'ranScript':
        return t.kind === 'predict' && Boolean(p.opened[`run:${t.scriptFile}`]);
    }
  }

  rank(): { title: string; detail: string } {
    const cleared = (id: string) => Boolean(this.state.progress[id]?.cleared);
    const gateDone = GATE_TRIALS.filter(cleared).length;
    const market = cleared('potion-shop') ? 1 : 0;
    return { title: rankTitle(cleared), detail: gateDone < GATE_TRIALS.length ? `The Gate ${gateDone}/3` : `The Market ${market}/6` };
  }

  // ───────────── commands ─────────────

  private buildCommands(): Record<string, CommandDef> {
    const c: Record<string, CommandDef> = {};
    const add = (names: string[], def: CommandDef) => names.forEach((n) => (c[n] = def));

    add(['help', '?'], {
      usage: 'help',
      help: 'List every command',
      run: () => this.cmdHelp(),
    });
    add(['clear', 'cls'], {
      usage: 'clear',
      help: 'Clear the terminal',
      run: () => {
        this.lines = [];
      },
    });
    add(['trials', 'hall', 'map'], { usage: 'trials', help: 'List the trials', run: () => this.cmdTrials() });
    add(['start', 'select', 'enter'], { usage: 'start <code>', help: 'Start or resume a trial, e.g. `start G1`', run: (a) => this.cmdStart(a[0]) });
    add(['leave', 'exit', 'quit'], { usage: 'leave', help: 'Leave the trial (progress is saved)', run: () => this.cmdLeave() });
    add(['brief'], { usage: 'brief', help: 'Re-read the trial brief', run: () => this.cmdBrief() });
    add(['status', 'objectives'], { usage: 'status', help: 'Objectives and progress', run: () => this.cmdStatus() });
    add(['ls', 'dir'], { usage: 'ls [-a] [folder]', help: 'List files (-a shows hidden ones)', run: (a) => this.cmdLs(a) });
    add(['tree'], { usage: 'tree', help: 'Show every file', run: () => this.cmdTree() });
    add(['cat', 'read', 'less', 'more', 'type'], { usage: 'cat <file>', help: 'Print a file with line numbers', run: (a) => this.cmdCat(a[0]) });
    add(['edit', 'open', 'vim', 'nano', 'code'], { usage: 'edit <file>', help: 'Edit a file (creates new test files)', kinds: ['debug'], run: (a) => this.cmdEdit(a[0]) });
    add(['new', 'touch'], { usage: 'new <file>', help: 'Create a file, e.g. `new tests/my.test.js`', kinds: ['debug'], run: (a) => this.cmdEdit(a[0] ?? 'tests/my.test.js') });
    add(['rm', 'del'], { usage: 'rm <file>', help: 'Delete a test file', kinds: ['debug'], run: (a) => this.cmdRm(a[0]) });
    add(['reset'], { usage: 'reset <file>', help: 'Restore a file to its original state', kinds: ['debug'], run: (a) => this.cmdReset(a[0]) });
    add(['diff'], { usage: 'diff [file]', help: 'Show what you changed', kinds: ['debug'], run: (a) => this.cmdDiff(a[0]) });
    add(['test', 'tests'], { usage: 'run tests', help: 'Run your tests + the sealed regression checks', kinds: ['debug'], run: () => this.cmdTests() });
    add(['run', 'node'], {
      usage: 'run tests | run <file>',
      help: 'Run the tests, or run a file and see what it prints',
      kinds: ['debug', 'predict'],
      run: (a) => (a[0] === 'tests' || a[0] === 'test' || !a[0] ? this.cmdTests() : this.cmdRunFile(a[0])),
    });
    add(['logs', 'log'], { usage: 'logs', help: 'Read the system\'s logs', kinds: ['debug'], run: () => this.cmdLogs() });
    add(['reproduce', 'repro', 'replay'], { usage: 'reproduce <id>', help: 'Replay a reported case against your current code', kinds: ['debug'], run: (a) => this.cmdReproduce(a[0]) });
    add(['inspect'], { usage: 'inspect <thing>', help: 'Inspect the running system', kinds: ['debug'], run: (a) => this.cmdInspect(a[0]) });
    add(['git'], { usage: 'git log | git show <hash>', help: 'Read the git history', kinds: ['explore'], run: (a) => this.cmdGit(a) });
    add(['unlock'], { usage: 'unlock <passphrase>', help: 'Try a passphrase on the gate', kinds: ['explore'], run: (_a, raw) => this.cmdUnlock(raw) });
    add(['predict'], { usage: 'predict <line 1> | <line 2> | …', help: 'Predict what the script prints', kinds: ['predict'], run: (_a, raw) => this.cmdPredict(raw) });
    add(['hint'], { usage: 'hint', help: 'Ask Sage for a hint (costs Focus)', run: () => this.cmdHint() });
    add(['ask', 'talk', 'sage'], { usage: 'ask sage <question>', help: 'Talk to Sage', run: (_a, raw) => this.cmdAsk(raw) });
    add(['ship', 'submit'], { usage: 'ship', help: 'Ship your fix and get your engineering report', kinds: ['debug'], run: () => this.cmdShip() });
    add(['report'], { usage: 'report', help: 'Show your last report for this trial', run: () => this.cmdReport() });
    add(['restart'], { usage: 'restart --yes', help: 'Restart the current trial from scratch', run: (a) => this.cmdRestart(a) });
    add(['history'], { usage: 'history', help: 'Commands you have typed', run: () => this.history.slice(-30).forEach((h, i) => this.print(`${String(i + 1).padStart(4)}  ${h}`, 'dim')) });
    add(['profile'], { usage: 'profile', help: 'Your badges, and a page you can share', run: () => this.setScreen('profile') });
    add(['leaderboard', 'board'], { usage: 'leaderboard', help: 'See who has proven the most', run: () => this.setScreen('board') });
    add(['whoami', 'rank'], { usage: 'whoami', help: 'Your rank and cleared trials', run: () => this.cmdWhoami() });
    add(['export'], { usage: 'export', help: 'Download your save file', run: () => this.cmdExport() });
    add(['import'], { usage: 'import', help: 'Load a save file', run: () => this.cmdImport() });
    add(['about'], { usage: 'about', help: 'About DevTrials', run: () => this.cmdAbout() });
    return c;
  }

  private cmdHelp() {
    const t = this.trial;
    const seen = new Set<CommandDef>();
    const rows: CommandDef[] = [];
    for (const def of Object.values(this.commands)) {
      if (seen.has(def)) continue;
      seen.add(def);
      if (def.kinds && (!t || !def.kinds.includes(t.kind))) continue;
      rows.push(def);
    }
    this.print('COMMANDS', 'title');
    for (const r of rows) this.print(`  ${r.usage.padEnd(30)} ${r.help}`);
    this.blank();
    this.print('Tab completes commands and file names. ↑/↓ walks your history. Ctrl+L clears.', 'dim');
    if (!t) this.print('More commands appear inside a trial.', 'dim');
  }

  private cmdTrials() {
    this.print('THE ORDER OF TRIALS', 'title');
    let circle = '';
    for (const t of TRIALS) {
      if (t.circle !== circle) {
        circle = t.circle;
        this.blank();
        this.print(circle.toUpperCase(), 'accent');
      }
      const p = this.state.progress[t.id];
      const status = p?.cleared ? '✓ cleared' : p?.report ? '· shipped' : p ? '· in progress' : '';
      this.print(`  [${t.code}] ${t.title.toUpperCase().padEnd(26)} ${t.skills.join(', ').padEnd(26)} ${String(t.minutes).padStart(2)} min  ${status}`);
    }
    for (const s of COMING_SOON) {
      this.print(`  [${s.code}] ${s.title.toUpperCase().padEnd(26)} ${s.skills.join(', ').padEnd(26)} coming soon`, 'dim');
    }
    this.blank();
    this.print('Type `start G1` to begin at the Gate, or `start 01` to jump straight to the Potion Shop.', 'dim');
  }

  private cmdStart(code: string | undefined) {
    if (!code) {
      this.print('Usage: start <code>   e.g. `start G1`', 'warn');
      return;
    }
    const t = findTrial(code);
    if (!t) {
      const soon = COMING_SOON.find((s) => s.code.toLowerCase() === code.toLowerCase());
      this.print(soon ? `${soon.title} is still being built. Soon.` : `No trial called "${code}". Type \`trials\`.`, 'warn');
      return;
    }
    this.foldTime();
    const fresh = !this.state.progress[t.id];
    if (fresh) this.state.progress[t.id] = newProgress(t.files);
    this.state.activeTrial = t.id;
    this.segmentStart = Date.now();
    this.failStreak = 0;
    this.strugglingShown = false;
    this.lines = [];
    this.screen = 'trial';
    this.results = null;
    const first =
      t.kind === 'explore'
        ? 'README.txt'
        : t.kind === 'predict'
          ? t.scriptFile
          : (Object.keys(t.files).find((f) => !isTestFile(f) && f !== 'catalog.js' && f !== 'shop.js') ?? Object.keys(t.files)[0]);
    this.openTabs = [];
    this.activeFile = null;
    this.openFile(first, false);
    this.print(`${t.label} · ${t.circle.toUpperCase()}`, 'accent');
    this.print(t.title.toUpperCase(), 'title');
    this.print(`Difficulty: ${t.difficulty}   Skills: ${t.skills.join(' · ')}   Time: ${t.minutes} min`, 'dim');
    this.blank();
    for (const l of t.brief) this.print(l);
    this.blank();
    if (fresh) {
      this.event('entered trial');
      this.sage('trialStart');
    } else {
      this.print(this.progress?.report ? 'You have shipped this trial before. Keep improving it, or `restart --yes` for a clean slate.' : 'Resumed where you left off.', 'dim');
    }
    this.print('Type `ls` to look around, or `help` for commands.', 'dim');
  }

  private cmdLeave() {
    if (!this.trial) {
      this.print('You are already outside. Type `trials`.', 'dim');
      return;
    }
    this.foldTime();
    this.print(`Left ${this.trial.title}. Your progress is saved.`, 'dim');
    this.state.activeTrial = null;
    this.screen = 'map';
    this.failStreak = 0;
    this.sage('climb');
    this.activeFile = null;
    this.openTabs = [];
  }

  private cmdBrief() {
    const r = this.requireTrial();
    if (!r) return;
    this.print(`${r.t.label} · ${r.t.title.toUpperCase()}`, 'title');
    for (const l of r.t.brief) this.print(l);
  }

  private cmdStatus() {
    const r = this.requireTrial();
    if (!r) return;
    const { t, p } = r;
    this.print(`${t.label} · ${t.title}`, 'title');
    this.print(`Time ${fmtTime(this.elapsed())} / ${t.minutes}:00   Focus ${p.focus}   Hints used ${p.hintsUsed}`, 'dim');
    this.blank();
    this.print('OBJECTIVES', 'accent');
    for (const o of t.objectives) this.print(`  ${this.objectiveDone(o.check, t, p) ? '[x]' : '[ ]'} ${o.text}`);
    if (t.kind === 'debug') {
      this.blank();
      this.print(`Findings proven: ${p.proven.length}/?   Fixed: ${p.fixed.length}/?   Regressions: ${p.regressions.length}`);
      this.print('(The total number of bugs is revealed when you ship.)', 'dim');
    }
  }

  private listing(files: FileMap, dir: string, all: boolean): string[] {
    const prefix = dir ? `${dir}/` : '';
    const entries = new Set<string>();
    for (const path of Object.keys(files)) {
      if (!path.startsWith(prefix)) continue;
      const rest = path.slice(prefix.length);
      const [head, ...more] = rest.split('/');
      if (!all && head.startsWith('.')) continue;
      entries.add(more.length ? `${head}/` : head);
    }
    return [...entries].sort((a, b) => (a.endsWith('/') === b.endsWith('/') ? a.localeCompare(b) : a.endsWith('/') ? -1 : 1));
  }

  private cmdLs(args: string[]) {
    const r = this.requireTrial();
    if (!r) return;
    const all = args.some((a) => a.startsWith('-') && a.includes('a'));
    const dir = this.resolve(args.find((a) => !a.startsWith('-'))) ?? '';
    const entries = this.listing(r.p.files, dir === '.' ? '' : dir, all);
    if (entries.length === 0) {
      this.print(dir ? `ls: ${dir}: no such folder` : '(empty)', 'warn');
      return;
    }
    this.print(entries.join('    '));
    if (all && entries.some((e) => e.startsWith('.'))) this.event('listed hidden files');
  }

  private cmdTree() {
    const r = this.requireTrial();
    if (!r) return;
    this.print(`${r.t.dir}/`, 'accent');
    const paths = Object.keys(r.p.files).filter((p) => !p.split('/').some((s) => s.startsWith('.'))).sort();
    paths.forEach((path, i) => this.print(`${i === paths.length - 1 ? '└──' : '├──'} ${path}`));
  }

  private cmdCat(arg: string | undefined) {
    const r = this.requireTrial();
    if (!r) return;
    const path = this.resolve(arg);
    if (!path) {
      this.print('Usage: cat <file>', 'warn');
      return;
    }
    const src = r.p.files[path];
    if (src === undefined) {
      const isDir = Object.keys(r.p.files).some((f) => f.startsWith(`${path}/`));
      this.print(isDir ? `${path} is a folder. Try \`ls ${path}\`.` : `cat: ${path}: no such file`, 'warn');
      return;
    }
    const lines = src.replace(/\n$/, '').split('\n');
    const width = String(lines.length).length;
    this.print(`── ${path} ${'─'.repeat(Math.max(4, 40 - path.length))}`, 'dim');
    lines.forEach((l, i) => this.print(`${String(i + 1).padStart(width)} │ ${l}`, 'code'));
    const count = (r.p.opened[path] ?? 0) + 1;
    r.p.opened[path] = count;
    if (count === 1) this.event(`read ${path}`);
    if (count === 3 || count === 6 || count === 10) this.sage('rereadFile', { file: path, count, nth: count });
  }

  private cmdEdit(arg: string | undefined) {
    const r = this.requireTrial();
    if (!r) return;
    const path = this.resolve(arg);
    if (!path) {
      this.print('Usage: edit <file>', 'warn');
      return;
    }
    if (r.p.files[path] === undefined) {
      if (!path.endsWith('.js')) {
        this.print('New files must be JavaScript (.js). Tests go in tests/ and end in .test.js', 'warn');
        return;
      }
      const isTest = isTestFile(path);
      const depth = path.split('/').length - 1;
      const up = depth === 0 ? './' : '../'.repeat(depth);
      r.p.files[path] = isTest
        ? `// Your tests. Require the code you want to test, for example:\n// const { checkout } = require('${up}checkout');\n\ntest('describe what should happen', () => {\n  // expect(actual).toBe(expected);\n});\n`
        : '// New file\n\nmodule.exports = {};\n';
      this.print(`Created ${path}`, 'ok');
      this.event(`created ${path}`);
    }
    this.openFile(path);
    this.print(`Opened ${path} in the code panel. Ctrl+S saves.`, 'dim');
  }

  /** Shows a file in the code panel (counts as reading it). */
  openFile(path: string, count = true) {
    const p = this.progress;
    if (!p || p.files[path] === undefined) return;
    this.activeFile = path;
    if (!this.openTabs.includes(path)) this.openTabs = [...this.openTabs, path].slice(-6);
    if (count) {
      const n = (p.opened[path] ?? 0) + 1;
      p.opened[path] = n;
      if (n === 1) this.event(`read ${path}`);
      if (n === 4 || n === 8) this.sage('rereadFile', { file: path, count: n, nth: n });
    }
    this.persist();
  }

  closeTab(path: string) {
    this.openTabs = this.openTabs.filter((x) => x !== path);
    if (this.activeFile === path) this.activeFile = this.openTabs[this.openTabs.length - 1] ?? null;
    this.emit();
  }

  /** Creates a new test file from the UI. */
  newTestFile() {
    const p = this.progress;
    if (!p) return;
    let n = 1;
    let path = 'tests/my.test.js';
    while (p.files[path] !== undefined) path = `tests/my-${++n}.test.js`;
    void this.execute(`new ${path}`);
  }

  toast(kind: Toast['kind'], title: string, text = '') {
    const toast = { id: this.nextToastId++, kind, title, text };
    this.toasts = [...this.toasts, toast].slice(-4);
    const expire = () => {
      // Messages wait behind the big full-screen moments, so they are not missed.
      if (this.reveal || this.eruption || this.results) return void setTimeout(expire, 2500);
      this.toasts = this.toasts.filter((x) => x.id !== toast.id);
      this.emit();
    };
    setTimeout(expire, kind === 'info' ? 3500 : 5500);
  }

  setScreen(screen: Screen) {
    if (screen !== 'trial' && this.trial) {
      this.foldTime();
      this.state.activeTrial = null;
      this.activeFile = null;
      this.openTabs = [];
    }
    if (screen === 'map' && this.screen !== 'map') this.sage('climb');
    this.screen = screen;
    this.visiting = null;
    this.results = null;
    this.eruption = null;
    this.reveal = null;
    this.persist();
  }

  /** Opens someone else's profile. */
  visit(who: Visiting) {
    this.setScreen('profile');
    this.visiting = who;
    this.emit();
  }

  rename(name: string) {
    this.state.name = cleanName(name);
    this.persist();
  }

  private awardBadges(quiet = false) {
    const have = (this.state.badges ??= {});
    for (const id of deservedBadges(this.state)) {
      if (have[id]) continue;
      have[id] = dayKey();
      const b = BADGES.find((x) => x.id === id)!;
      if (!quiet) this.toast('badge', `Badge: ${b.name}`, b.how);
    }
  }

  dismissEruption() {
    this.eruption = null;
    this.emit();
  }

  dismissReveal() {
    this.reveal = null;
    this.emit();
  }

  /** Records a day of practice for the streak (test runs and clears). */
  private practiced() {
    const key = dayKey();
    const activity = (this.state.activity ??= {});
    const first = !activity[key];
    const before = computeStreak(activity).current;
    activity[key] = (activity[key] ?? 0) + 1;
    if (first) {
      const after = computeStreak(activity).current;
      if (after > 1 && after > before) this.toast('streak', `${after}-day streak`, "Today's lantern is lit. See you tomorrow.");
      else if (after === 1) this.toast('streak', 'A lantern is lit', 'Practise tomorrow to start a streak.');
    }
    this.awardBadges();
  }

  get streak() {
    return computeStreak(this.state.activity);
  }

  closeResults() {
    this.results = null;
    this.emit();
  }

  /** Called by the editor when the player saves. */
  saveFile(path: string, content: string) {
    const t = this.trial;
    const p = this.progress;
    if (!t || !p || t.kind !== 'debug') return;
    const before = p.files[path] ?? '';
    if (before === content) return;
    p.files[path] = content;
    if (isTestFile(path)) {
      const added = countTests(content) - countTests(before);
      if (added > 0) {
        const first = p.testsWritten === 0;
        p.testsWritten += added;
        this.event(`wrote ${added === 1 ? 'a test' : `${added} tests`} in ${path}`);
        if (first) this.sage('firstTestWritten');
      } else if (added < 0 && t.files[path] !== undefined && countTests(content) < countTests(t.files[path])) {
        this.sage('testDeleted');
      }
    } else {
      this.event(`edited ${path}`);
    }
    this.print(`Saved ${path}`, 'ok');
    this.persist();
  }

  private cmdRm(arg: string | undefined) {
    const r = this.requireTrial();
    if (!r) return;
    const path = this.resolve(arg);
    if (!path || r.p.files[path] === undefined) {
      this.print(`rm: ${arg ?? ''}: no such file`, 'warn');
      return;
    }
    if (!isTestFile(path)) {
      this.print('Only test files can be deleted. Use `reset <file>` to undo changes to code.', 'warn');
      return;
    }
    delete r.p.files[path];
    this.print(`Deleted ${path}`, 'ok');
    this.event(`deleted ${path}`);
    if (r.t.files[path] !== undefined) this.sage('testDeleted');
  }

  private cmdReset(arg: string | undefined) {
    const r = this.requireTrial();
    if (!r) return;
    const path = this.resolve(arg);
    if (!path || r.t.files[path] === undefined) {
      this.print(path ? `${path} isn't an original file. Use \`rm\` for files you created.` : 'Usage: reset <file>', 'warn');
      return;
    }
    r.p.files[path] = r.t.files[path];
    this.print(`Restored ${path}`, 'ok');
    this.event(`reset ${path}`);
    this.sage('resetFile', { file: path });
  }

  private cmdDiff(arg: string | undefined) {
    const r = this.requireTrial();
    if (!r) return;
    const only = this.resolve(arg);
    const paths = [...new Set([...Object.keys(r.t.files), ...Object.keys(r.p.files)])].filter((p) => !only || p === only).sort();
    let any = false;
    for (const path of paths) {
      const a = r.t.files[path];
      const b = r.p.files[path];
      if (a === b) continue;
      any = true;
      this.print(`── ${path}${a === undefined ? ' (new)' : b === undefined ? ' (deleted)' : ''}`, 'accent');
      for (const line of lineDiff(a ?? '', b ?? '')) {
        this.print(line, line.startsWith('+') ? 'ok' : line.startsWith('-') ? 'err' : 'dim');
      }
    }
    if (!any) this.print('No changes yet.', 'dim');
  }

  // ───────────── running code ─────────────

  private async evaluate(t: DebugTrial, p: TrialProgress): Promise<Verdict | null> {
    const outcome = await runInWorker(buildEvaluationJobs(t, p.files));
    if (outcome.timedOut) {
      this.print('✗ Your code was still running after several seconds and was stopped.', 'err');
      this.sage('timeout');
      return null;
    }
    if (outcome.crashed) {
      this.print(`✗ The runtime crashed: ${outcome.crashed}`, 'err');
      return null;
    }
    return judge(t, outcome.results);
  }

  private async cmdTests() {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'debug') return;
    const t = r.t;
    const p = r.p;
    this.print('Running tests…', 'dim');
    this.emit();
    const v = await this.evaluate(t, p);
    if (!v) return;

    const before = { proven: [...p.proven], fixed: [...p.fixed], regressions: [...p.regressions] };

    // Player and visible tests, grouped by file.
    const files = playerTestFiles(p.files);
    for (const file of files) {
      const results = v.playerResults.filter((x) => x.file === file);
      this.print(file, 'accent');
      if (results.length === 0) this.print('  (no tests ran)', 'dim');
      for (const res of results) {
        this.print(`  ${res.passed ? '✓' : '✗'} ${res.name}`, res.passed ? 'ok' : 'err');
        if (!res.passed && res.error) this.print(`      ${res.error}`, 'warn');
      }
    }
    for (const err of v.loadErrors) this.print(`✗ ${err}`, 'err');

    this.print('SEALED CHECKS · existing behaviour (code hidden)', 'accent');
    for (const res of v.regressionChecks) {
      this.print(`  ${res.passed ? '✓' : '✗'} ${res.name.replace('[regression] ', '')}`, res.passed ? 'ok' : 'err');
    }

    const passed = v.playerResults.filter((x) => x.passed).length + v.regressionChecks.filter((x) => x.passed).length;
    const failed = v.playerResults.length + v.regressionChecks.length - passed;
    this.blank();
    this.print(
      `${passed} passed · ${failed} failed · Flux ${fmtNum(v.flux)} · Aether ${fmtNum(v.aether)}`,
      failed ? 'warn' : 'ok',
    );

    p.proven = v.proven;
    p.provenBy = v.provenBy;
    p.fixed = v.fixed;
    p.regressions = v.regressions;
    p.lastRun = {
      flux: v.flux,
      maxTestFlux: v.maxTestFlux,
      fluxBudget: DEFAULT_FLUX_BUDGET,
      aether: v.aether,
      aetherBudget: DEFAULT_AETHER_BUDGET,
      passed,
      failed,
    };
    this.practiced();
    this.print(`Findings proven: ${p.proven.length}/?   Fixed: ${p.fixed.length}/?`, 'dim');
    this.event(`ran tests: ${passed} passed, ${failed} failed`);

    const newlyProven = v.proven.filter((b) => !before.proven.includes(b));
    const newlyFixed = v.fixed.filter((b) => !before.fixed.includes(b));
    for (const b of newlyProven) this.event(`proved a bug (${t.bugs.find((x) => x.id === b)?.title})`);
    for (const b of newlyFixed) this.event(`fixed a bug (${t.bugs.find((x) => x.id === b)?.title})`);
    const broke = v.regressions.filter((x) => !before.regressions.includes(x));
    if (broke.length) {
      this.event(`regression: ${broke[0]}`);
      p.regressionCount = (p.regressionCount ?? 0) + 1;
    }
    if (newlyProven.length) {
      const b = newlyProven[0];
      this.reveal = { number: v.proven.indexOf(b) + 1, witness: v.provenBy[b] ?? '', at: Date.now() };
    }
    for (let i = 0; i < newlyFixed.length; i++) this.toast('fixed', 'Bug fixed', 'The sealed checks agree.');
    if (broke.length) this.toast('regression', 'Regression!', `This worked before: ${broke[0]}`);

    const progress = newlyProven.length > 0 || newlyFixed.length > 0;
    this.failStreak = progress ? 0 : this.failStreak + (failed > 0 || v.loadErrors.length ? 1 : 0);

    // One Sage reaction per run, most important first. Proving a bug always makes Sage proud, and a stuck player always gets kindness.
    const stuck = this.failStreak >= STUCK_AFTER;
    const syntax = v.loadErrors.find((e) => e.includes('SyntaxError') || /\(line \d+/.test(e));
    if (syntax) {
      const where = syntax.match(/([\w/.-]+\.js) \(line (\d+)/);
      this.sage('syntaxError', { where: where ? `${where[1]} line ${where[2]}` : 'the error above' });
    } else if (v.fluxExceeded) this.sage('fluxExceeded');
    else if (newlyProven.length) this.sage('bugProven');
    else if (broke.length && !stuck) {
      const count = p.regressionCount ?? 1;
      this.sage(count > 1 ? 'regressionAgain' : 'regression');
      if (count > 1) this.eruption = { broke: broke[0], count, at: Date.now() };
    } else if (broke.length) this.sage('struggling');
    else if (newlyFixed.length) this.sage(v.fixed.length === t.bugs.length && v.regressions.length === 0 ? 'allFixed' : 'bugFixed');
    else if (stuck && !this.strugglingShown) {
      this.strugglingShown = true;
      this.sage('struggling');
    } else if (failed > 0) this.sage('testsFailing', { failed });
    else if (p.proven.length === 0) this.sage('testsAllPassNothingProven');
  }

  private async runScript(files: FileMap, script: string): Promise<boolean> {
    const job: Job = { id: 'script', files, script };
    const outcome = await runInWorker([job]);
    if (outcome.timedOut) {
      this.print('✗ Still running after several seconds. Stopped.', 'err');
      this.sage('timeout');
      return false;
    }
    if (outcome.crashed) {
      this.print(`✗ The runtime crashed: ${outcome.crashed}`, 'err');
      return false;
    }
    const res = outcome.results[0];
    for (const l of res.logs) this.print(l, 'code');
    for (const e of res.errors) this.print(`✗ ${e}`, 'err');
    if (res.fluxExceeded) this.sage('fluxExceeded');
    this.print(`Flux ${fmtNum(res.flux)} · Aether ${fmtNum(res.aether)}`, 'dim');
    return res.errors.length === 0;
  }

  private async cmdRunFile(arg: string) {
    const r = this.requireTrial();
    if (!r) return;
    const path = this.resolve(arg);
    if (!path || r.p.files[path] === undefined) {
      this.print(`run: ${arg}: no such file`, 'warn');
      return;
    }
    if (isTestFile(path)) {
      this.print('That\'s a test file. Use `run tests` to run tests.', 'warn');
      return;
    }
    if (r.t.kind === 'predict' && !r.p.predicted) {
      this.sage('predictFirst');
      return;
    }
    await this.runScript(r.p.files, `require('./${path}');`);
    r.p.opened[`run:${path}`] = (r.p.opened[`run:${path}`] ?? 0) + 1;
    this.event(`ran ${path}`);
  }

  private cmdLogs() {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'debug') return;
    if (!r.t.logs?.length) {
      this.print('This system keeps no logs. Suspicious in itself.', 'dim');
      return;
    }
    this.print('── shop ledger · day 1 ─────────────────────', 'dim');
    for (const l of r.t.logs) this.print(l, l.includes('WARN') || l.includes('complaint') ? 'warn' : 'code');
    r.p.opened['logs:'] = (r.p.opened['logs:'] ?? 0) + 1;
    if (r.p.opened['logs:'] === 1) {
      this.event('read the logs');
      this.sage('logs');
    }
  }

  private async cmdReproduce(id: string | undefined) {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'debug') return;
    const scenarios = r.t.scenarios ?? {};
    if (!id || !scenarios[id]) {
      if (id) this.print(`No reported case "${id}".`, 'warn');
      this.print('Cases you can reproduce:', 'accent');
      for (const [k, s] of Object.entries(scenarios)) this.print(`  reproduce ${k.padEnd(6)} ${s.description}`);
      return;
    }
    const s = scenarios[id];
    this.print(`Reproducing ${id}: ${s.description}`, 'accent');
    if (r.p.reproduced === 0) this.sage('reproduce');
    this.emit();
    await this.runScript(r.p.files, s.script);
    r.p.reproduced += 1;
    this.event(`reproduced ${id}`);
  }

  private async cmdInspect(what: string | undefined) {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'debug') return;
    const inspect = r.t.inspect ?? {};
    const key = what && (inspect[what] ? what : what === 'inventory' || what === 'shelves' ? 'shop' : undefined);
    if (!key || !inspect[key]) {
      this.print('You can inspect:', 'accent');
      for (const [k, s] of Object.entries(inspect)) this.print(`  inspect ${k.padEnd(8)} ${s.description}`);
      return;
    }
    this.print(`Inspecting ${key}: ${inspect[key].description}`, 'accent');
    this.emit();
    await this.runScript(r.p.files, inspect[key].script);
    r.p.reproduced += 1;
    this.event(`inspected ${key}`);
  }

  // ───────────── explore & predict ─────────────

  private cmdGit(args: string[]) {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'explore') return;
    const t = r.t as ExploreTrial;
    const sub = args[0];
    if (sub === 'log') {
      for (const c of t.commits) {
        this.print(`commit ${c.hash}`, 'warn');
        this.print(`Date:   ${c.date}`, 'dim');
        this.print(`    ${c.message}`);
        this.blank();
      }
      this.event('read git log');
      return;
    }
    if (sub === 'show') {
      const c = t.commits.find((x) => args[1] && x.hash.startsWith(args[1]));
      if (!c) {
        this.print('Usage: git show <hash>   (hashes are in `git log`)', 'warn');
        return;
      }
      this.print(`commit ${c.hash}`, 'warn');
      this.print(`    ${c.message}`);
      this.blank();
      for (const l of c.diff.split('\n')) this.print(l, l.startsWith('+') ? 'ok' : l.startsWith('-') ? 'err' : 'dim');
      const first = !r.p.opened[`git:${c.hash}`];
      r.p.opened[`git:${c.hash}`] = 1;
      if (first) {
        this.event(`git show ${c.hash}`);
        if (c.diff.includes('PART 3')) this.sage('gitFound');
      }
      return;
    }
    this.print('Usage: git log | git show <hash>', 'warn');
  }

  private cmdUnlock(raw: string) {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'explore') return;
    const t = r.t as ExploreTrial;
    if (r.p.unlocked) {
      this.print('The gate is already open. Go on through: `trials`.', 'dim');
      return;
    }
    const guess = raw.toLowerCase().replace(/["'`]/g, '').replace(/\s+/g, ' ').trim();
    if (!guess) {
      this.print('Usage: unlock <passphrase>', 'warn');
      return;
    }
    if (guess !== t.passphrase) {
      this.event(`tried passphrase "${guess}"`);
      this.sage('unlockWrong');
      return;
    }
    r.p.unlocked = true;
    this.event('unlocked the gate');
    this.print('  ╔══════════╗', 'ok');
    this.print('  ║  ▒▒  ▒▒  ║   *creak*', 'ok');
    this.print('  ║  ▒▒  ▒▒  ║', 'ok');
    this.print('  ╚══════════╝', 'ok');
    this.sage('unlockRight');
    this.toast('unlock', 'The gate opens', 'Prove before fixing.');
    this.finishSimple(t, r.p, ['Passphrase      prove before fixing']);
  }

  private cmdPredict(raw: string) {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'predict') return;
    const t = r.t as PredictTrial;
    if (!raw) {
      this.print(`Usage: predict <line 1> | <line 2> | …   (${t.expected.length} lines)`, 'warn');
      return;
    }
    const parts = (raw.includes('|') ? raw.split('|') : raw.split(/\s+/)).map((x) => x.trim().replace(/^["']|["']$/g, ''));
    r.p.predictAttempts = (r.p.predictAttempts ?? 0) + 1;
    r.p.predicted = true;
    let right = 0;
    t.expected.forEach((exp, i) => {
      const got = parts[i] ?? '(nothing)';
      const ok = got === exp;
      if (ok) right++;
      this.print(`  line ${i + 1}: ${got.padEnd(10)} ${ok ? '✓' : '✗'}`, ok ? 'ok' : 'err');
    });
    if (parts.length > t.expected.length) this.print(`  (you predicted ${parts.length} lines; it prints ${t.expected.length})`, 'warn');
    this.event(`predicted (${right}/${t.expected.length} right)`);
    if (right === t.expected.length && parts.length === t.expected.length) {
      this.sage('predictRight');
      this.print('Now `run scroll.js` to watch the machine agree with you.', 'dim');
      if (!r.p.cleared) this.finishSimple(t, r.p, [`Attempts        ${r.p.predictAttempts}`]);
    } else {
      this.sage('predictWrong');
      this.print('You may `run scroll.js` now to see the real output, or predict again.', 'dim');
    }
  }

  private finishSimple(t: TrialDef, p: TrialProgress, extra: string[]) {
    this.foldTime();
    const time = p.elapsedMs;
    const lines = [
      `${t.label} COMPLETE · ${t.title.toUpperCase()}`,
      '',
      ...extra,
      `Time            ${fmtTime(time)}`,
      `Commands        ${p.commands}`,
      `Hints used      ${p.hintsUsed}`,
    ];
    const report: Report = {
      trialId: t.id,
      cleared: true,
      shippedAt: Date.now(),
      elapsedMs: time,
      lines,
      score: Math.max(0, 100 - p.hintsUsed * 10),
      stats: [
        ...extra.map((e) => {
          const [label, ...rest] = e.split(/\s{2,}/);
          return { label, value: rest.join(' ') };
        }),
        { label: 'Time', value: fmtTime(time) },
        { label: 'Commands', value: String(p.commands) },
        { label: 'Hints used', value: String(p.hintsUsed) },
      ],
      timeline: p.events.slice(-12),
    };
    const rankBefore = this.rank().title;
    p.report = report;
    p.cleared = true;
    this.practiced();
    this.results = report;
    this.blank();
    for (const l of lines) this.print(l, l === lines[0] ? 'title' : 'out');
    this.announceRank(rankBefore);
    const next = TRIALS[TRIALS.indexOf(t) + 1];
    if (next) this.print(`Next: \`start ${next.code}\` · ${next.title}`, 'accent');
  }

  private announceRank(before: string) {
    const after = this.rank();
    if (after.title !== before) {
      this.blank();
      this.print(`RANK UP · ${before} → ${after.title}`, 'title');
      this.print('The Gate is behind you. The Market District is open.', 'dim');
      this.toast('rank', `Rank up: ${after.title}`, 'The Gate is behind you. The Market District is open.');
    }
  }

  // ───────────── Sage, hints, ship ─────────────

  private cmdHint() {
    const r = this.requireTrial();
    if (!r) return;
    const { t, p } = r;
    const hint = t.hints[p.hintsUsed];
    if (!hint) {
      this.sage('noHintsLeft');
      return;
    }
    if (hint.cost > p.focus) {
      this.sage('noFocus');
      return;
    }
    p.focus -= hint.cost;
    p.hintsUsed += 1;
    this.sage('hint');
    this.print(`  ${hint.level.toUpperCase()} (−${hint.cost} Focus): ${hint.text}`, 'accent');
    this.print(`  Focus left: ${p.focus}`, 'dim');
    this.event(`used a hint (${hint.level})`);
  }

  private cmdAsk(raw: string) {
    const q = raw.replace(/^sage\b[,:]?\s*/i, '').trim();
    if (/\b(answer|solution|solve|which line|where is|what'?s wrong|tell me|cheat|give me)\b/i.test(q)) {
      this.sage('askAnswer');
      return;
    }
    if (!q) {
      const p = this.progress;
      const t = this.trial;
      if (!t) this.sage('firstVisit');
      else if (t.kind === 'debug' && p && p.testsWritten === 0) {
        this.sage('askGeneric');
        this.print('  (You haven\'t written a test yet. In this Order, that\'s how bugs get proven.)', 'dim');
      } else this.sage('askGeneric');
      return;
    }
    this.sage('askGeneric');
  }

  private async cmdShip() {
    const r = this.requireTrial();
    if (!r || r.t.kind !== 'debug') return;
    const t = r.t as DebugTrial;
    const p = r.p;
    this.print('Shipping… running the full sealed suite.', 'dim');
    this.emit();
    const v = await this.evaluate(t, p);
    if (!v) return;
    p.proven = v.proven;
    p.fixed = v.fixed;
    p.regressions = v.regressions;
    this.event('shipped');
    this.foldTime();

    const total = t.bugs.length;
    const found = new Set([...v.proven, ...v.fixed]);
    const change = changeSize(t.files, p.files);
    const g = grade(t, v);
    const { cleared, investigation, testing, rootCause, safety } = g;
    const score = g.score - p.hintsUsed * 2;
    const testsWritten = Math.max(0, playerTestFiles(p.files).reduce((n, f) => n + countTests(p.files[f]), 0) - playerTestFiles(t.files).reduce((n, f) => n + countTests(t.files[f]), 0));

    const lines: string[] = [];
    lines.push(`${cleared ? 'TRIAL CLEARED' : 'TRIAL SHIPPED'} · ${t.label} ${t.title.toUpperCase()} · ${t.difficulty.toUpperCase()}`);
    lines.push('');
    lines.push(`Bugs found        ${found.size}/${total}`);
    lines.push(`Proven by test    ${v.proven.length}/${total}`);
    lines.push(`Fixed             ${v.fixed.length}/${total}`);
    lines.push(`Regressions       ${v.regressions.length}`);
    lines.push(`Tests written     ${testsWritten}`);
    lines.push(`Change size       ${change.lines} lines, ${change.files} files`);
    lines.push(`Focus spent       ${10 - p.focus}`);
    lines.push(`Time              ${fmtTime(p.elapsedMs)} / ${t.minutes}:00`);
    lines.push(`Score             ${Math.max(0, score)}`);
    lines.push('');
    lines.push('ENGINEERING SIGNALS');
    lines.push(`Investigation     ${bar(investigation)}  ${signal(investigation)}`);
    lines.push(`Testing           ${bar(testing)}  ${signal(testing)}`);
    lines.push(`Root-causing      ${bar(rootCause)}  ${signal(rootCause)}`);
    lines.push(`Regression safety ${bar(safety)}  ${signal(safety)}`);
    lines.push('');
    lines.push('WHAT WAS HIDING');
    for (const bug of t.bugs) {
      const mark = v.fixed.includes(bug.id) ? (v.proven.includes(bug.id) ? '✓ fixed + proven' : '✓ fixed (not proven)') : v.proven.includes(bug.id) ? '◐ proven, not fixed' : '✗ escaped';
      lines.push(`${mark.padEnd(22)} ${bug.title}`);
      lines.push(`    ${bug.explanation}`);
      lines.push('');
    }
    if (v.regressions.length) {
      lines.push('');
      lines.push('REGRESSIONS');
      for (const reg of v.regressions) lines.push(`✗ ${reg}`);
    }
    lines.push('');
    lines.push('TIMELINE');
    for (const e of p.events.slice(-14)) lines.push(`${fmtTime(e.t)}  ${e.text}`);

    const rankBefore = this.rank().title;
    const report: Report = {
      trialId: t.id,
      cleared,
      shippedAt: Date.now(),
      elapsedMs: p.elapsedMs,
      lines,
      score: Math.max(0, score),
      stats: [
        { label: 'Bugs found', value: `${found.size}/${total}` },
        { label: 'Proven by test', value: `${v.proven.length}/${total}` },
        { label: 'Fixed', value: `${v.fixed.length}/${total}` },
        { label: 'Regressions', value: String(v.regressions.length) },
        { label: 'Tests written', value: String(testsWritten) },
        { label: 'Change size', value: `${change.lines} lines · ${change.files} files` },
        { label: 'Focus spent', value: String(10 - p.focus) },
        { label: 'Time', value: `${fmtTime(p.elapsedMs)} / ${t.minutes}:00` },
      ],
      signals: [
        { label: 'Investigation', ratio: investigation, level: signal(investigation) },
        { label: 'Testing', ratio: testing, level: signal(testing) },
        { label: 'Root-causing', ratio: rootCause, level: signal(rootCause) },
        { label: 'Regression safety', ratio: safety, level: signal(safety) },
      ],
      bugs: t.bugs.map((bug) => ({
        title: bug.title,
        explanation: bug.explanation,
        status: v.fixed.includes(bug.id)
          ? v.proven.includes(bug.id)
            ? 'fixed-proven'
            : 'fixed'
          : v.proven.includes(bug.id)
            ? 'proven'
            : 'escaped',
      })),
      regressions: v.regressions,
      timeline: p.events.slice(-14),
    };
    p.report = report;
    p.provenBy = v.provenBy;
    if (cleared) p.cleared = true;
    this.practiced();
    this.results = report;

    this.blank();
    lines.forEach((l, i) => {
      const kind: LineKind =
        i === 0 ? 'title' : ['ENGINEERING SIGNALS', 'WHAT WAS HIDING', 'TIMELINE', 'REGRESSIONS'].includes(l) ? 'accent' : l.startsWith('✓') ? 'ok' : l.startsWith('✗') ? 'err' : l.startsWith('◐') ? 'warn' : 'out';
      this.print(l, kind);
    });
    this.blank();
    const perfect = v.fixed.length === total && v.proven.length === total && v.regressions.length === 0;
    if (perfect) this.sage('shipPerfect');
    else if (cleared) this.sage('shipCleared');
    else if (v.fixed.length === 0 && v.proven.length === 0) this.sage('shipNothing');
    else if (v.regressions.length) this.sage('shipRegression');
    else if (v.fixed.length < total) this.sage('shipEscaped', { escaped: countBugs(total - v.fixed.length) });
    else this.sage('shipUnproven');
    this.announceRank(rankBefore);
    this.print(cleared ? 'You can keep improving this trial, or `trials` to move on.' : 'Keep going: fix what escaped and `ship` again.', 'dim');
  }

  private cmdReport() {
    const r = this.requireTrial();
    if (!r) return;
    if (!r.p.report) {
      this.print('No report yet. Finish the trial first.', 'dim');
      return;
    }
    for (const l of r.p.report.lines) this.print(l);
  }

  private cmdRestart(args: string[]) {
    const r = this.requireTrial();
    if (!r) return;
    if (args[0] !== '--yes') {
      this.print('This wipes your code and progress for this trial. Type `restart --yes` to confirm.', 'warn');
      return;
    }
    this.state.progress[r.t.id] = newProgress(r.t.files);
    this.segmentStart = Date.now();
    this.print('Trial restarted. Clean slate.', 'ok');
    this.event('entered trial');
  }

  private cmdWhoami() {
    const rank = this.rank();
    this.print(`trialist · ${rank.title.toUpperCase()}`, 'title');
    this.print(rank.detail, 'dim');
    this.blank();
    for (const t of TRIALS) {
      const p = this.state.progress[t.id];
      if (!p) continue;
      const status = p.cleared ? `cleared · score ${p.report?.score ?? '-'}` : p.report ? 'shipped, not cleared' : 'in progress';
      this.print(`  [${t.code}] ${t.title.padEnd(20)} ${status}`);
    }
    if (!Object.keys(this.state.progress).length) this.print('  No trials attempted yet. `trials` to begin.', 'dim');
  }

  private cmdExport() {
    this.foldTime();
    this.hooks.download?.('devtrials-save.json', exportState(this.state));
    this.print('Save file downloaded: devtrials-save.json. Keep it to move your progress to another device.', 'ok');
  }

  private async cmdImport() {
    const text = await this.hooks.pickFile?.();
    if (!text) {
      this.print('No file chosen.', 'dim');
      return;
    }
    try {
      this.state = importState(text);
      this.segmentStart = Date.now();
      this.print('Save file loaded.', 'ok');
    } catch (e) {
      this.print(`Couldn't load that file: ${e instanceof Error ? e.message : String(e)}`, 'err');
    }
  }

  private cmdAbout() {
    this.print('DEVTRIALS', 'title');
    this.print('An open-source engineering arena. Investigate broken systems, prove bugs with tests,');
    this.print('fix them without breaking anything else.');
    this.blank();
    this.print('Everything runs in your browser: your code, the tests, Sage. Nothing is sent anywhere unless you share it.', 'dim');
    this.print('Progress is saved in this browser. `export` downloads a save file.', 'dim');
  }
}

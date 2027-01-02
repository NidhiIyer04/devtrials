// The film about how DevTrials works, drawn by the game's own art and components.
// Nothing here plays on its own: tools/film.mjs asks for one moment at a time with
// window.seek(seconds), so every frame is exact and lines up with the narration.
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Game } from '../src/game/game';
import { Patch, Sage, Valley } from '../src/ui/art';
import { sceneCard } from '../src/ui/cards';
import { Eruption } from '../src/ui/Eruption';
import { ProofMoment } from '../src/ui/ProofMoment';
import { REALM } from '../src/ui/realm';
import '@fontsource/grenze-gotisch/latin-800.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '../src/styles.css';
import './film.css';

/** What the narrator says, and when. */
const LINES: [from: number, to: number, text: string][] = [
  [0.5, 5.0, 'DevTrials drops you into a broken codebase, and nobody tells you what’s wrong.'],
  [5.25, 9.5, 'That’s what real engineering is like, and most puzzle sites don’t teach it.'],
  [10.5, 12.55, 'You can’t just change the code and hope.'],
  [12.65, 15.3, 'First, you write a test that catches the bug.'],
  [15.45, 18.9, 'Then you run it, and a card turns over. Bug proven.'],
  [19.7, 23.1, 'How does it know that’s a real proof, and not a lucky guess?'],
  [23.2, 25.9, 'It runs your test on different copies of the code.'],
  [26.0, 28.85, 'On the original code, your test has to fail.'],
  [28.95, 32.45, 'On a copy with only that one bug fixed, it has to pass.'],
  [32.55, 36.9, 'If both are true, your test really caught that bug. Nothing else counts.'],
  [37.8, 39.95, 'Players can write an infinite loop.'],
  [40.05, 45.25, 'So their code runs in a Web Worker, a separate thread, and the page never freezes.'],
  [45.35, 47.95, 'Before it runs, the code is rewritten.'],
  [48.05, 53.25, 'A parser called Acorn reads it, and a small counter goes into every loop and function.'],
  [53.35, 55.7, 'Too much work, and the counter stops it.'],
  [55.8, 58.85, 'If even that fails, a timer ends the worker.'],
  [59.75, 62.75, 'There are three layers. React draws the game.'],
  [62.85, 65.45, 'The engine runs the tests and judges them.'],
  [65.5, 70.15, 'And each trial is only data: some files, their bugs, and hidden checks.'],
  [70.25, 74.7, 'The hidden checks also catch anything you break while you’re fixing something else.'],
  [75.55, 77.3, 'Why is there no server?'],
  [77.4, 82.4, 'Running strangers’ code on your own computers is a security risk, and it costs money.'],
  [82.5, 86.5, 'Here, code only ever runs in the browser of the person who wrote it.'],
  [87.35, 93.4, 'Its weakness? It’s only JavaScript, and someone determined could find the answers in the page’s source.'],
  [93.5, 96.8, 'That’s fine for practice. It wouldn’t be for an exam.'],
  [97.7, 103.5, 'That’s DevTrials. Broken code, hidden bugs, and a fix only counts once you’ve proved it.'],
];

const plate = (name: string) => `/plates/${name}.jpg`;
const TYPED = 36; // pictures of the test being typed
const noop = () => {};
const pretend = (g: object) => ({ dismissReveal: noop, dismissEruption: noop, sageSays: '', ...g }) as unknown as Game;
const proven = pretend({ reveal: { at: 1, number: 1, witness: 'refuses to sell more than the shelf holds' } });
const broken = pretend({ eruption: { at: 1, count: 2, broke: 'cancelling an order refunds it and restocks the shelf' } });

const at = (id: string) => REALM.find((n) => n.id === id)!;
const roadCards = [
  sceneCard(at('library'), 'sealed', false, 742, 662, 46, false),
  sceneCard(at('market'), 'open', true, 552, 674, 78, false),
  sceneCard(at('gate'), 'open', false, 352, 700, 88, false),
].join('');

interface SceneDef {
  from: number;
  to: number;
  view: (Act: ActType) => ReactNode;
}

interface ActProps {
  in?: number;
  how?: string;
  dur?: number;
  out?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
type ActType = (props: ActProps) => ReactNode;

/** Something that arrives at a moment of the film, and may leave at another. */
const actFrom = (origin: number): ActType => function Act({ in: start, how = 'rise', dur = 0.7, out, className = '', style, children }) {
  const parts: string[] = [];
  if (start !== undefined) parts.push(`f-${how} ${dur}s var(--out) ${start - origin}s backwards`);
  if (out !== undefined) parts.push(`f-leave 0.35s ease-in ${out - origin}s forwards`);
  return (
    <div className={className} style={{ ...style, animation: parts.join(', ') }}>
      {children}
    </div>
  );
};

const Code = ({ children }: { children: string }) => (
  <pre className="f-code">
    {children.split('\n').map((line, i) => (
      <div key={i} className={line.startsWith('+') ? 'plus' : line.startsWith('-') ? 'bad' : ''}>
        {line.replace(/^[+-]/, '') || ' '}
      </div>
    ))}
  </pre>
);

const SCENES: SceneDef[] = [
  {
    from: 0,
    to: 9.95,
    view: (Act) => (
      <>
        <div className="f-zoom">
          <Valley cards={roadCards} walkerX={690} walkerY={800} />
        </div>
        <h1 className="f-wordmark">
          Dev
          <br />
          Trials
        </h1>
        <Act in={2.05} how="drop" dur={0.9} className="f-fill">
          <img className="f-plate slow" src={plate('shop')} alt="" />
        </Act>
        <Act in={5.05} how="up" dur={0.8} className="f-fill f-night">
          <img className="f-climb" src={plate('map')} alt="" />
        </Act>
        <Act in={7.15} how="up" dur={0.8} className="f-fill f-cream">
          <img className="f-scroll75" src={plate('seventy')} alt="" />
        </Act>
      </>
    ),
  },
  {
    from: 9.95,
    to: 19.3,
    view: (Act) => (
      <>
        <div className="f-fill f-typing">
          <img className="f-plate" src={plate('shop')} alt="" />
          <div className="f-fill" data-plates data-from="12.5" data-to="15.1">
            {Array.from({ length: TYPED }, (_, i) => (
              <img key={i} className="f-plate" src={plate(`type-${i}`)} alt="" />
            ))}
          </div>
          <div className="f-pointer">
            <svg viewBox="0 0 24 24" width="30" aria-hidden="true">
              <path d="M4 2L20 13L12.5 14L16 21.5L13 23L9.5 15.5L4 20Z" fill="#fff6dc" stroke="#16302c" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <Act in={16.15} how="fade" dur={0.25} className="f-fill f-proof">
          <div className="f-late">
            <ProofMoment game={proven} />
          </div>
        </Act>
      </>
    ),
  },
  {
    from: 19.3,
    to: 37.35,
    view: (Act) => (
      <>
        <div className="f-fill f-pine" />
        <div className="f-fill f-moonlight">
          <div className="f-rays" />
        </div>
        <Act in={19.5} className="f-title f-turns">
          Proof, not a lucky guess
        </Act>
        <Act in={20.3} how="pop" className="f-sheet" style={{ left: 110, top: 330, width: 720 }}>
          <h3>Your test</h3>
          <Code>{"const shop =\n  createInventory({ healing: 2 });\n\ntry {\n  shop.take('healing', 5);\n} catch {}\n\nexpect(shop.count('healing'))\n  .toBe(2);"}</Code>
        </Act>
        <svg className="f-fill f-roads" viewBox="0 0 1920 1080" aria-hidden="true">
          <path className="r1" pathLength="1" d="M830 560C910 560 890 385 985 385" />
          <path className="r2" pathLength="1" d="M830 560C910 560 890 735 985 735" />
        </svg>
        <Act in={23.7} how="slide" className="f-sheet" style={{ left: 985, top: 240, width: 560 }}>
          <h3>The original code</h3>
          <Code>{'take(potion, quantity) {\n-  shelves[potion] =\n-    count(potion) - quantity;\n}'}</Code>
        </Act>
        <Act in={24.3} how="slide" className="f-sheet" style={{ left: 985, top: 565, width: 560 }}>
          <h3>A copy, this one bug fixed</h3>
          <Code>{'take(potion, quantity) {\n+  if (quantity > available) {\n+    throw new Error(…);\n+  }\n  …'}</Code>
        </Act>
        <Act in={27.5} how="stamp" dur={0.45} className="f-verdict no" style={{ left: 1590, top: 290 }}>
          Must fail
        </Act>
        <Act in={31.1} how="stamp" dur={0.45} className="f-verdict yes" style={{ left: 1590, top: 770 }}>
          Must pass
        </Act>
        <Act in={33.1} how="land" dur={1.1} className="f-moth">
          <Patch mood="found" size={250} />
        </Act>
        <Act in={33.7} how="fade" className="f-found">
          Bug proven
        </Act>
      </>
    ),
  },
  {
    from: 37.35,
    to: 59.25,
    view: (Act) => (
      <>
        <div className="f-fill f-pine" />
        <Act in={37.6} className="f-title">
          Running code you can’t trust
        </Act>
        <Act in={40.3} how="slideright" className="f-page">
          <div className="f-page-moon" />
          <Sage mood="calm" beard />
          <b>The page</b>
          <span>It never waits</span>
        </Act>
        <Act in={41.0} how="slide" className="f-worker">
          <b>Web Worker</b>
          <span>A separate thread for the player’s code</span>
        </Act>
        <div className="f-sheet f-loop">
          <pre className="f-code">
            <div>{'while (true) {'}</div>
            <div className="f-insert">{'  __flux();'}</div>
            <div>{'  brew(potion);'}</div>
            <div>{'}'}</div>
            <div> </div>
            <div>{'function brew(potion) {'}</div>
            <div className="f-insert late">{'  __flux();'}</div>
            <div>{'  stir(potion);'}</div>
            <div>{'}'}</div>
          </pre>
        </div>
        <Act in={50.9} className="f-gauge" style={{ top: 400 }}>
          <span>Counter</span>
          <b data-count="2000000" data-from="51.4" data-to="54.4">
            0
          </b>
          <div className="f-bar fill">
            <i />
          </div>
          <Act in={54.5} how="stamp" dur={0.4} className="f-stop">
            Over budget. Stopped.
          </Act>
        </Act>
        <Act in={55.7} className="f-gauge" style={{ top: 655 }}>
          <span>Timer</span>
          <div className="f-bar drain">
            <i />
          </div>
          <Act in={57.6} how="stamp" dur={0.4} className="f-stop">
            No answer. Worker ended.
          </Act>
        </Act>
      </>
    ),
  },
  {
    from: 59.25,
    to: 70.1,
    view: (Act) => (
      <>
        <div className="f-fill f-moss" />
        <div className="f-bigmoon" />
        <Sage mood="pleased" beard className="f-bigsage" viewBox="-330 -480 660 1000" />
        <Act in={59.5} className="f-title">
          Three layers
        </Act>
        {(
          [
            [61.1, 290, 'The hat: React', 'Draws the game', 1240, 360],
            [62.8, 500, 'The head: the engine', 'Runs the tests and judges them', 1318, 655],
            [65.5, 710, 'The beard: the trials', 'Only data: files, bugs and hidden checks', 1345, 850],
          ] as const
        ).map(([when, top, name, what, x, y]) => (
          <Fragment key={name}>
            <Act in={when} how="slideright" className="f-layer" style={{ top }}>
              <b>{name}</b>
              <span>{what}</span>
            </Act>
            <Act in={when + 0.3} how="wipe" className="f-fill">
              <svg viewBox="0 0 1920 1080" className="f-fill f-pointerline" aria-hidden="true">
                <path d={`M795 ${top + 72}L${x} ${y}`} />
                <circle cx={x} cy={y} r="13" />
              </svg>
            </Act>
          </Fragment>
        ))}
      </>
    ),
  },
  {
    from: 70.1,
    to: 75.05,
    view: () => (
      <div className="f-erupt">
        <Eruption game={broken} onShowChanges={noop} />
      </div>
    ),
  },
  {
    from: 75.05,
    to: 86.95,
    view: (Act) => (
      <>
        <div className="f-fill f-pine" />
        <Act in={77.3} how="slideright" dur={0.9} className="f-half hot">
          <div className="f-half-moon" />
          <Sage mood="furious" beard />
          <h3>With a server</h3>
          <Act in={78.2}>Strangers’ code runs on your computers</Act>
          <Act in={80.6}>You pay for every player</Act>
        </Act>
        <Act in={82.3} how="slide" dur={0.9} className="f-half cool">
          <div className="f-half-moon" />
          <Sage mood="pleased" beard />
          <h3>In the browser</h3>
          <Act in={83.1}>Code runs on its author’s own computer</Act>
          <Act in={84.6}>Free to host</Act>
        </Act>
        <Act in={75.3} className="f-title f-center" out={77.3}>
          Why no server?
        </Act>
      </>
    ),
  },
  {
    from: 86.95,
    to: 97.3,
    view: (Act) => (
      <>
        <div className="f-fill f-cream" />
        <div className="f-side">
          <div className="f-side-moon" />
          <Sage mood="grumpy" beard viewBox="-330 -480 660 1000" />
        </div>
        <Act in={87.2} className="f-title f-ink">
          What it can’t do
        </Act>
        <Act in={88.6} className="f-weak" style={{ top: 330 }}>
          <b>Other languages</b>
          <span>Only JavaScript, for now</span>
        </Act>
        <Act in={90.2} className="f-weak" style={{ top: 530 }}>
          <b>Keep a secret</b>
          <span>The answers are somewhere in the page’s source</span>
        </Act>
        <Act in={93.5} how="stamp" dur={0.5} className="f-ok">
          Good for practice, not for an exam
        </Act>
      </>
    ),
  },
  {
    from: 97.3,
    to: 104,
    view: (Act) => (
      <>
        <div className="f-zoom out">
          <Valley mood="proud" cards={roadCards} walkerX={690} walkerY={800} />
        </div>
        <Act in={97.6}>
          <h1 className="f-wordmark">
            Dev
            <br />
            Trials
          </h1>
        </Act>
        <Act in={100.9} className="f-url">
          nidhiiyer04.github.io/devtrials
          <small>Designed and directed by Nidhi Iyer · built with AI pair-programming</small>
        </Act>
      </>
    ),
  },
];

const FADE = 0.45;
const ACTS = new Map(SCENES.map((s) => [s, actFrom(s.from)]));

function Film({ t }: { t: number }) {
  const live = SCENES.filter((s) => t >= s.from && t < s.to + FADE);
  const line = LINES.find(([a, b]) => t >= a && t < b);
  return (
    <div className="film">
      {live.map((s) => (
        <section key={s.from} className="f-scene" data-start={s.from} style={{ animationDuration: `${s.from ? FADE : 0.001}s` }}>
          {s.view(ACTS.get(s)!)}
        </section>
      ))}
      {line && <p className="f-line">{line[2]}</p>}
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

async function seek(t: number) {
  flushSync(() => root.render(<Film t={t} />));
  // Hold everything before waiting for pictures, or the animations run on without us.
  for (const a of document.getAnimations()) a.pause();
  await Promise.all([...document.images].map((i) => (i.complete && i.dataset.ready ? 0 : i.decode().then(() => (i.dataset.ready = '1')))));
  for (const el of document.querySelectorAll<HTMLElement>('[data-plates]')) {
    const k = (t - Number(el.dataset.from)) / (Number(el.dataset.to) - Number(el.dataset.from));
    const shown = k < 0 ? -1 : Math.min(el.children.length - 1, Math.floor(k * el.children.length));
    [...el.children].forEach((c, i) => ((c as HTMLElement).style.visibility = i === shown ? 'visible' : 'hidden'));
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) {
    const k = clamp((t - Number(el.dataset.from)) / (Number(el.dataset.to) - Number(el.dataset.from)));
    el.textContent = Math.round(Number(el.dataset.count) * k ** 2).toLocaleString('en-US');
  }
  for (const a of document.getAnimations()) {
    const scene = ((a.effect as KeyframeEffect).target as Element | null)?.closest<HTMLElement>('[data-start]');
    a.pause();
    if (scene) a.currentTime = (t - Number(scene.dataset.start)) * 1000;
  }
  await document.fonts.ready;
}
Object.assign(window, { seek });

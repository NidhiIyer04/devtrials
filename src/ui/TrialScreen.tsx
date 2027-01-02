import { Fragment, Suspense, lazy, useRef, useState } from 'react';
import { fmtTime, type Game } from '../game/game';
import { SEALED_PATH, type DebugTrial, type ExploreTrial, type PredictTrial, type TrialDef } from '../trials';
import type { TrialProgress } from '../game/state';
import { Typewriter, spoken } from './fx';
import { BeardTop, GateArt, Icon } from './art';
import { EditorFailed, ErrorBoundary } from './ErrorBoundary';
import { Eruption } from './Eruption';
import { ProofMoment } from './ProofMoment';
import { Terminal } from './Terminal';

// CodeMirror is only downloaded when a trial is open.
const Editor = lazy(() => import('./Editor').then((m) => ({ default: m.Editor })));

type MobileTab = 'files' | 'code' | 'play' | 'console' | 'case';

const TAB_NAME: Record<MobileTab, string> = { files: 'Files', code: 'Code', play: 'Gate', console: 'Console', case: 'Case' };

export function TrialScreen({ game }: { game: Game }) {
  const t = game.trial!;
  const p = game.progress!;
  const saveRef = useRef<(() => void) | null>(null);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<MobileTab>('code');

  /** Runs a command, saving unsaved code first so the run sees it. */
  const run = (cmd: string) => {
    saveRef.current?.();
    void game.execute(cmd);
  };
  const editable = t.kind === 'debug' && Boolean(game.activeFile?.endsWith('.js'));
  const tabs: MobileTab[] = t.kind === 'debug' ? ['files', 'code', 'console', 'case'] : ['files', 'code', 'play', 'console', 'case'];
  const actions = t.kind === 'debug' && (
    <div className="run-actions">
      <button className="btn red" disabled={game.busy} onClick={() => run('run tests')}>
        <Icon name="play" /> Run tests
      </button>
      <button className="btn moon" disabled={game.busy} onClick={() => run('ship')}>
        <Icon name="flag" /> Ship
      </button>
    </div>
  );

  return (
    <div className={`screen trial-screen kind-${t.kind} mtab-${tab} feels-${game.sageMood}`}>
      <div className="desk">
        <TrialHud game={game} t={t} p={p} onLeave={() => run('leave')}>
          {actions}
        </TrialHud>
        <div className="workspace">
          <aside className="pane files-pane">
            <FileTree
              game={game}
              t={t}
              p={p}
              onOpen={(f) => {
                saveRef.current?.();
                game.openFile(f);
                setTab('code');
              }}
            />
          </aside>

          <div className="bench">
            <section className="pane code-pane">
              <div className="tabs">
                {game.openTabs.map((f) => (
                  <div key={f} className={`tab ${f === game.activeFile ? 'active' : ''}`}>
                    <button className="tab-name" aria-current={f === game.activeFile || undefined} onClick={() => game.openFile(f, false)}>
                      {f.split('/').pop()}
                      {f === game.activeFile && dirty && <span className="dirty-dot" title="Unsaved" />}
                    </button>
                    <button className="tab-x" onClick={() => game.closeTab(f)} aria-label={`Close ${f}`}>
                      <Icon name="close" size={13} />
                    </button>
                  </div>
                ))}
                <span className="tab-note">
                  {!game.activeFile ? '' : !editable ? 'Read-only' : dirty ? (
                    <button className="save-btn" onClick={() => saveRef.current?.()}>
                      Save <kbd>Ctrl S</kbd>
                    </button>
                  ) : (
                    'Saved'
                  )}
                </span>
              </div>
              <div className="code-body">
                {game.activeFile && p.files[game.activeFile] !== undefined ? (
                  <ErrorBoundary fallback={(error) => <EditorFailed error={error} />}>
                    <Suspense fallback={<div className="code-empty">Unrolling the scroll…</div>}>
                      <Editor
                        key={game.activeFile}
                        path={game.activeFile}
                        content={p.files[game.activeFile]}
                        readOnly={!editable}
                        onSave={(f, c) => game.saveFile(f, c)}
                        onDirty={setDirty}
                        saveRef={saveRef}
                      />
                    </Suspense>
                  </ErrorBoundary>
                ) : (
                  <div className="code-empty">Pick a file to read it.</div>
                )}
              </div>
            </section>

            {t.kind === 'predict' && <PredictBoard game={game} t={t} p={p} run={run} />}

            <section className="pane console-pane">
              <Instruments game={game} t={t} run={run} />
              <Terminal game={game} />
              {t.kind === 'debug' && (
                <div className="gauges">
                  <Gauge label="Flux" kind="flux" value={p.lastRun?.flux ?? 0} max={p.lastRun?.fluxBudget ?? 2_000_000} hint="Flux: the computational work your code did on the last run" />
                  <Gauge label="Aether" kind="aether" value={p.lastRun?.aether ?? 0} max={p.lastRun?.aetherBudget ?? 500_000} hint="Aether: the memory your code allocated on the last run" />
                </div>
              )}
            </section>
          </div>

          {t.kind === 'explore' && <ExploreBoard game={game} t={t} p={p} run={run} />}
        </div>
      </div>

      <CaseBoard game={game} t={t} p={p} run={run} />

      {actions && <div className="phone-actions">{actions}</div>}
      <nav className="mobile-tabs" aria-label="Panels">
        {tabs.map((m) => (
          <button key={m} className={tab === m ? 'on' : ''} aria-current={tab === m || undefined} onClick={() => setTab(m)}>
            {m === 'play' && t.kind === 'predict' ? 'Predict' : TAB_NAME[m]}
          </button>
        ))}
      </nav>

      <ProofMoment game={game} />
      <Eruption game={game} onShowChanges={() => {
        setTab('console');
        run('diff');
      }} />
    </div>
  );
}

// ───────────── top bar ─────────────

function TrialHud({ game, t, p, onLeave, children }: { game: Game; t: TrialDef; p: TrialProgress; onLeave: () => void; children: React.ReactNode }) {
  const elapsed = game.elapsed();
  const over = elapsed > t.minutes * 60_000 && !p.report;
  return (
    <header className="topbar trial-hud">
      <button className="bar-btn" onClick={onLeave} aria-label="Leave to the Realm">
        <Icon name="back" size={18} /> <span className="wide-only">Realm</span>
      </button>
      <h1>
        {t.title} <span>{t.label}</span>
      </h1>
      <div className={`clock ${over ? 'over' : ''}`} title={`${t.minutes} minute target`}>
        <Icon name="glass" size={18} /> {fmtTime(elapsed)}
        <span className="wide-only"> / {t.minutes}:00</span>
      </div>
      <div className="focus-pips" role="img" aria-label={`Focus ${p.focus} of 10. Hints cost Focus.`} title={`Focus ${p.focus}/10. Hints cost Focus.`}>
        <span>Focus</span>
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className={i < p.focus ? 'on' : ''} />
        ))}
      </div>
      {children}
    </header>
  );
}

function Instruments({ game, t, run }: { game: Game; t: TrialDef; run: (cmd: string) => void }) {
  const tools: [string, string, string?][] =
    t.kind === 'debug'
      ? [
          ...(t.logs ? [['Read logs', 'logs'] as [string, string]] : []),
          ...Object.entries(t.scenarios ?? {}).map(([id, s]): [string, string, string] => [`Replay #${id}`, `reproduce ${id}`, s.description]),
          ...Object.entries(t.inspect ?? {}).map(([id, s]): [string, string, string] => [`Inspect ${id}`, `inspect ${id}`, s.description]),
          ['My changes', 'diff'],
        ]
      : t.kind === 'explore'
        ? [
            ['Read the history', 'git log'],
            ['Look around', 'ls'],
          ]
        : [];
  return (
    <div className="instruments">
      <h2>Console</h2>
      {tools.map(([label, cmd, hint], i) => {
        // Reported cases share one "Replay" label, so the row fits.
        const [, id] = label.match(/^Replay (#.+)/) ?? [];
        return (
          <Fragment key={cmd}>
            {id && !tools[i - 1]?.[0].startsWith('Replay') && <span className="tool-label">Replay</span>}
            <button className="tool" aria-label={label} disabled={game.busy} onClick={() => run(cmd)} title={hint}>
              {id ?? label}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}

// ───────────── File tree ─────────────

function FileTree({ game, t, p, onOpen }: { game: Game; t: TrialDef; p: TrialProgress; onOpen: (f: string) => void }) {
  // Hidden files only appear once the player has found them (ls -a). Looking closer is part of the game.
  const seenHidden = p.events.some((e) => e.text === 'listed hidden files') || Object.keys(p.opened).some((k) => k.startsWith('.'));
  const files = Object.keys(p.files)
    .filter((f) => f !== SEALED_PATH)
    .filter((f) => seenHidden || !f.split('/').some((s) => s.startsWith('.')))
    .sort((a, b) => {
      const da = a.includes('/');
      const db = b.includes('/');
      return da === db ? a.localeCompare(b) : da ? -1 : 1;
    });
  const groups = new Map<string, string[]>();
  for (const f of files) {
    const dir = f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '';
    groups.set(dir, [...(groups.get(dir) ?? []), f]);
  }
  return (
    <div className="tree">
      <div className="tree-head">
        <h2>{t.dir}/</h2>
        {t.kind === 'debug' && (
          <button className="tool" onClick={() => game.newTestFile()} title="Create a new test file">
            + test
          </button>
        )}
      </div>
      <ul>
        {[...groups.entries()].map(([dir, list]) => (
          <li key={dir || '.'}>
            {dir && <div className="dir">{dir}/</div>}
            <ul className={dir ? 'nested' : ''}>
              {list.map((f) => {
                const changed = t.files[f] === undefined ? 'new' : t.files[f] !== p.files[f] ? 'mod' : '';
                return (
                  <li key={f}>
                    <button className={`file ${f === game.activeFile ? 'active' : ''} ${p.opened[f] ? 'read' : 'unread'}`} onClick={() => onOpen(f)}>
                              <span className="fname">{f.split('/').pop()}</span>
                      {changed && <span className={`badge ${changed}`}>{changed === 'new' ? 'N' : 'M'}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ───────────── the case board, written on Sage's beard ─────────────

function CaseBoard({ game, t, p, run }: { game: Game; t: TrialDef; p: TrialProgress; run: (cmd: string) => void }) {
  const [briefOpen, setBriefOpen] = useState(t.kind !== 'debug' || p.commands < 3);
  const done = t.objectives.map((o) => game.objectiveDone(o.check, t, p));
  return (
    <aside className="case-pane" aria-label="Sage and the case">
      <div className="case-face" key={game.sageMood}>
        <BeardTop mood={game.sageMood} />
      </div>
      <div className="case-notes">
        <SagePanel game={game} t={t} p={p} run={run} />

        {p.regressions.length > 0 && (
          <section className="note regressions">
            <h3>
              Broken by your changes <span>{p.regressions.length === 1 ? '1 regression' : `${p.regressions.length} regressions`}</span>
            </h3>
            {p.regressions.slice(0, 4).map((r) => (
              <div key={r} className="ev bad">
                <div className="ev-top">
                  <b>{r}</b>
                  <span className="tag deep">Regression</span>
                </div>
                <p>This worked before you changed the code.</p>
              </div>
            ))}
          </section>
        )}

        <section className="note">
          <h3>
            Objectives{' '}
            <span>
              {done.filter(Boolean).length}/{done.length}
            </span>
          </h3>
          <ol className="quests">
            {t.objectives.map((o, i) => (
              <li key={o.text} className={done[i] ? 'done' : ''}>
                <span className="qmark" aria-hidden="true">
                  {done[i] && <Icon name="check" size={13} />}
                </span>
                <span>
                  {o.text}
                  {done[i] && <span className="sr-only"> (done)</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {t.kind === 'debug' && <Evidence game={game} t={t} p={p} />}

        <section className="note brief">
          <h3>
            <button onClick={() => setBriefOpen((o) => !o)} aria-expanded={briefOpen}>
              The brief <span aria-hidden="true">{briefOpen ? '−' : '+'}</span>
            </button>
          </h3>
          {briefOpen && t.brief.map((l, i) => (l ? <p key={i}>{l}</p> : null))}
          {briefOpen && (
            <p className="muted">
              {t.circle} · {t.difficulty} · {t.skills.join(', ')}
            </p>
          )}
        </section>
        {t.kind === 'explore' && <p className="muted">{t.commits.length} commits in this repository. Not everything is in the tree.</p>}
      </div>
    </aside>
  );
}

function SagePanel({ game, t, p, run }: { game: Game; t: TrialDef; p: TrialProgress; run: (cmd: string) => void }) {
  const [q, setQ] = useState('');
  const lastHint = p.hintsUsed > 0 ? t.hints[p.hintsUsed - 1] : null;
  const next = t.hints[p.hintsUsed];
  return (
    <section className="sage-panel">
      <p className="sage-line" aria-live="polite">
        {game.sageSays ? <Typewriter key={game.sageBeat} text={spoken(game.sageSays)} /> : '…'}
      </p>
      {lastHint && (
        <div className="hint-scroll">
          <b>{lastHint.level}</b>
          <p>{lastHint.text.split('`').map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))}</p>
        </div>
      )}
      <div className="hint-ask">
        <button className="btn ink" disabled={!next || game.busy} onClick={() => run('hint')}>
          {next ? `Hint · −${next.cost} Focus` : 'No hints left'}
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(`ask sage ${q}`);
            setQ('');
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask Sage…" aria-label="Ask Sage" />
        </form>
      </div>
    </section>
  );
}

function Evidence({ game, t, p }: { game: Game; t: DebugTrial; p: TrialProgress }) {
  const shipped = Boolean(p.report);
  const ids = [...new Set([...p.proven, ...p.fixed])];
  return (
    <section className="note evidence">
      <h3>
        Evidence <span>{shipped ? `${ids.length}/${t.bugs.length}` : `${ids.length} found · ? hidden`}</span>
      </h3>
      {ids.map((id, i) => {
        const bug = t.bugs.find((b) => b.id === id);
        return (
          <div key={id} className="ev">
            <div className="ev-top">
              <b>Anomaly {String(i + 1).padStart(2, '0')}</b>
              <span className="ev-tags">
                {p.proven.includes(id) && <span className="tag gold">Proven</span>}
                {p.fixed.includes(id) && <span className="tag moss">Fixed</span>}
              </span>
            </div>
            <p>{shipped && bug ? bug.title : p.provenBy?.[id] ? <>Witness: “{p.provenBy[id]}”</> : 'Fixed, but no test proves it yet.'}</p>
          </div>
        );
      })}
      {!shipped && <p className="muted">Write a test that fails on the broken code to add {ids.length ? 'more' : 'the first one'}.</p>}
      {!shipped && (
        <button className="btn line-ink small" disabled={game.busy} onClick={() => game.newTestFile()}>
          <Icon name="plus" /> New test
        </button>
      )}
    </section>
  );
}

function Gauge({ label, value, max, kind, hint }: { label: string; value: number; max: number; kind: string; hint: string }) {
  // Log scale: honest runs use a tiny fraction of the budget, so a linear bar would always look empty.
  const ratio = value <= 0 ? 0 : Math.min(1, Math.log10(value + 1) / Math.log10(max + 1));
  const full = value >= max;
  return (
    <div className={`gauge ${kind} ${full ? 'full' : ''}`} title={hint}>
      <b>{label}</b>
      <span className="gauge-track">
        <span style={{ transform: `scaleX(${ratio})` }} />
      </span>
      <span>{full ? 'Overload' : value.toLocaleString('en-US')}</span>
    </div>
  );
}

// ───────────── the other kinds of trial ─────────────

function ExploreBoard({ game, t, p, run }: { game: Game; t: ExploreTrial; p: TrialProgress; run: (cmd: string) => void }) {
  const [phrase, setPhrase] = useState('');
  const wrong = p.events.filter((e) => e.text.startsWith('tried passphrase')).length;
  return (
    <section className={`play-pane gate-pane ${p.unlocked ? 'open' : ''}`} aria-label={`${t.title}: the lock`}>
      <div className={`gate-shake ${wrong ? 'tried' : ''}`} key={wrong}>
        <GateArt />
      </div>
      {p.unlocked ? (
        <p className="gate-open">The gate stands open.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (phrase.trim()) run(`unlock ${phrase}`);
          }}
        >
          <label htmlFor="passphrase">Passphrase</label>
          <input id="passphrase" value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="Speak the passphrase…" autoComplete="off" spellCheck={false} />
          <button className="btn red" disabled={game.busy}>
            Unlock the gate
          </button>
        </form>
      )}
    </section>
  );
}

const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

function PredictBoard({ game, t, p, run }: { game: Game; t: PredictTrial; p: TrialProgress; run: (cmd: string) => void }) {
  const [vals, setVals] = useState<string[]>(() => t.expected.map(() => ''));
  const ready = vals.every((v) => v.trim());
  return (
    <form
      className="play-pane predict-pane"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) run(`predict ${vals.map((v) => v.trim()).join(' | ')}`);
      }}
    >
      <h2>What will it print?</h2>
      <p>One line per box. No running it first.</p>
      <div className="plines">
        {vals.map((v, i) => (
          <label key={i}>
            {ORDINAL[i] ?? i + 1} line
            <input value={v} onChange={(e) => setVals(vals.map((x, j) => (j === i ? e.target.value : x)))} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          </label>
        ))}
      </div>
      <div className="predict-go">
        <button className="btn red" disabled={!ready || game.busy}>
          Seal prediction
        </button>
        <button type="button" className="btn line-ink" disabled={!p.predicted || game.busy} onClick={() => run(`run ${t.scriptFile}`)}>
          <Icon name="play" /> Run it
        </button>
        {!p.predicted && <span>Unlocks after you predict.</span>}
      </div>
    </form>
  );
}

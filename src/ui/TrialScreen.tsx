import { Suspense, lazy, useRef, useState } from 'react';
import { fmtTime, type Game } from '../game/game';
import { isTestFile } from '../engine/paths';
import { SEALED_PATH, type DebugTrial, type ExploreTrial, type PredictTrial, type TrialDef } from '../trials';
import type { TrialProgress } from '../game/state';
import { Typewriter } from './fx';
import { Icon, Patch, Sage, type SagePose } from './art';
import { EditorFailed, ErrorBoundary } from './ErrorBoundary';
import { ProofMoment } from './ProofMoment';
import { Terminal } from './Terminal';

// CodeMirror is only downloaded when a trial is open.
const Editor = lazy(() => import('./Editor').then((m) => ({ default: m.Editor })));

type MobileTab = 'code' | 'case' | 'console' | 'files';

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

  return (
    <div className={`screen trial-screen kind-${t.kind} mtab-${tab}`}>
      <TrialHud game={game} t={t} p={p} onLeave={() => run('leave')} />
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

        <section className="pane code-pane">
          <div className="tabs" role="tablist">
            {game.openTabs.map((f) => (
              <div key={f} className={`tab ${f === game.activeFile ? 'active' : ''}`} role="tab" aria-selected={f === game.activeFile}>
                <button className="tab-name" onClick={() => game.openFile(f, false)}>
                  <FileIcon path={f} />
                  {f.split('/').pop()}
                  {f === game.activeFile && dirty && <span className="dirty-dot" title="Unsaved" />}
                </button>
                <button className="tab-x" onClick={() => game.closeTab(f)} aria-label={`Close ${f}`}>
                  <Icon name="close" size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="code-body">
            {game.activeFile && p.files[game.activeFile] !== undefined ? (
              <ErrorBoundary fallback={(error) => <EditorFailed error={error} />}>
                <Suspense fallback={<div className="code-loading">Unrolling the scroll…</div>}>
                  <Editor
                    key={game.activeFile}
                    path={game.activeFile}
                    content={p.files[game.activeFile]}
                    readOnly={t.kind !== 'debug' || !game.activeFile.endsWith('.js')}
                    onSave={(f, c) => game.saveFile(f, c)}
                    onDirty={setDirty}
                    saveRef={saveRef}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <div className="code-empty">
                <p>Pick a file from the tree to read it.</p>
              </div>
            )}
          </div>
          <div className="code-bar">
            <span className="path">{game.activeFile ?? ''}</span>
            {t.kind === 'debug' && game.activeFile?.endsWith('.js') ? (
              <button className="btn ghost small" disabled={!dirty} onClick={() => saveRef.current?.()}>
                {dirty ? 'Save' : 'Saved'} <kbd>Ctrl S</kbd>
              </button>
            ) : (
              <span className="muted small">read-only</span>
            )}
          </div>
        </section>

        <section className="pane console-pane">
          <div className="pane-head">
            <span>Console</span>
            <span className="muted small">type `help` for every command</span>
          </div>
          <Terminal game={game} />
        </section>

        <aside className="pane case-pane">
          <CaseBoard game={game} t={t} p={p} run={run} />
        </aside>
      </div>

      <ProofMoment game={game} />

      <nav className="mobile-tabs">
        {(['files', 'code', 'console', 'case'] as MobileTab[]).map((m) => (
          <button key={m} className={tab === m ? 'on' : ''} onClick={() => setTab(m)}>
            {m === 'case' ? 'Case' : m[0].toUpperCase() + m.slice(1)}
          </button>
        ))}
      </nav>
    </div>
  );
}

// ───────────── HUD ─────────────

function TrialHud({ game, t, p, onLeave }: { game: Game; t: TrialDef; p: TrialProgress; onLeave: () => void }) {
  const elapsed = game.elapsed();
  const limit = t.minutes * 60_000;
  const ratio = Math.min(1, elapsed / limit);
  const over = elapsed > limit && !p.report;
  const R = 15;
  const C = 2 * Math.PI * R;
  return (
    <header className="hud trial-hud">
      <button className="hud-btn" onClick={onLeave} aria-label="Leave to the gallery">
        <Icon name="back" size={15} /> Gallery
      </button>
      <div className="hud-trial">
        <span className="hud-code">{t.label}</span>
        <span className="hud-name">{t.title}</span>
      </div>
      <div className="hud-stats">
        <div className={`hourglass ${over ? 'over' : ''}`} title={`${t.minutes} minute target`}>
          <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r={R} className="hg-track" />
            <circle cx="19" cy="19" r={R} className="hg-fill" strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} transform="rotate(-90 19 19)" />
          </svg>
          <span className="hg-time">{fmtTime(elapsed)}</span>
        </div>
        <div className="focus-pips" title={`Focus ${p.focus}/10 — hints cost Focus`}>
          <span className="lbl">Focus</span>
          <span className="pips">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} className={i < p.focus ? 'on' : ''} />
            ))}
          </span>
        </div>
      </div>
    </header>
  );
}

// ───────────── File tree ─────────────

function FileIcon({ path }: { path: string }) {
  const cls = isTestFile(path) ? 'fi test' : path.endsWith('.js') ? 'fi js' : path.startsWith('.') || path.includes('/.') ? 'fi hidden' : 'fi txt';
  return <span className={cls} aria-hidden="true" />;
}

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
      <div className="pane-head">
        <span>{t.dir}/</span>
        {t.kind === 'debug' && (
          <button className="btn ghost small" onClick={() => game.newTestFile()} title="Create a new test file">
            + test
          </button>
        )}
      </div>
      <ul>
        {[...groups.entries()].map(([dir, list]) => (
          <li key={dir || '.'}>
            {dir && <div className="dir">▾ {dir}/</div>}
            <ul className={dir ? 'nested' : ''}>
              {list.map((f) => {
                const changed = t.files[f] === undefined ? 'new' : t.files[f] !== p.files[f] ? 'mod' : '';
                return (
                  <li key={f}>
                    <button className={`file ${f === game.activeFile ? 'active' : ''} ${p.opened[f] ? 'read' : 'unread'}`} onClick={() => onOpen(f)}>
                      <FileIcon path={f} />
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

// ───────────── Case board ─────────────

function CaseBoard({ game, t, p, run }: { game: Game; t: TrialDef; p: TrialProgress; run: (cmd: string) => void }) {
  const [briefOpen, setBriefOpen] = useState(p.commands < 3);
  const doneCount = t.objectives.filter((o) => game.objectiveDone(o.check, t, p)).length;
  return (
    <div className="caseboard">
      <section className="card brief-card">
        <button className="card-head" onClick={() => setBriefOpen((o) => !o)} aria-expanded={briefOpen}>
          <span className="card-title">The brief</span>
          <span className="chev">{briefOpen ? '−' : '+'}</span>
        </button>
        <h2>{t.title}</h2>
        <div className="chips">
          <span className="chip">{t.circle}</span>
          <span className="chip">{t.difficulty}</span>
          {t.skills.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
        {briefOpen && (
          <div className="brief">
            {t.brief.map((l, i) => (l ? <p key={i}>{l}</p> : null))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-title">
          Objectives <span className="muted">{doneCount}/{t.objectives.length}</span>
        </div>
        <ol className="quests">
          {t.objectives.map((o) => {
            const done = game.objectiveDone(o.check, t, p);
            return (
              <li key={o.text} className={done ? 'done' : ''}>
                <span className="qmark" aria-hidden="true">
                  {done && <Icon name="check" size={12} />}
                </span>
                <span>{o.text}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {t.kind === 'debug' && <DebugBoard game={game} t={t} p={p} run={run} />}
      {t.kind === 'explore' && <ExploreBoard game={game} t={t} p={p} run={run} />}
      {t.kind === 'predict' && <PredictBoard game={game} t={t} p={p} run={run} />}

      <SagePanel game={game} t={t} p={p} run={run} />
    </div>
  );
}

function Gauge({ label, value, max, kind, hint }: { label: string; value: number; max: number; kind: string; hint: string }) {
  // Log scale: honest runs use a tiny fraction of the budget, so a linear bar would always look empty.
  const ratio = value <= 0 ? 0 : Math.min(1, Math.log10(value + 1) / Math.log10(max + 1));
  return (
    <div className={`gauge ${kind}`} title={hint}>
      <div className="gauge-head">
        <span>{label}</span>
        <span className="muted">{value.toLocaleString('en-US')}</span>
      </div>
      <div className="gauge-track">
        <div className="gauge-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

function DebugBoard({ game, t, p, run }: { game: Game; t: DebugTrial; p: TrialProgress; run: (cmd: string) => void }) {
  const shipped = Boolean(p.report);
  const ids = [...new Set([...p.proven, ...p.fixed])];
  const total = shipped ? t.bugs.length : null;
  const busy = game.busy;
  return (
    <>
      <section className="card actions-card">
        <button className="btn primary" disabled={busy} onClick={() => run('run tests')}>
          <Icon name="play" size={13} /> Run tests
        </button>
        <button className="btn ship" disabled={busy} onClick={() => run('ship')}>
          <Icon name="flag" size={14} /> Ship
        </button>
        <button className="btn ghost" disabled={busy} onClick={() => game.newTestFile()}>
          <Icon name="plus" size={14} /> New test
        </button>
      </section>

      <section className="card">
        <div className="card-title">
          Evidence <span className="muted">{total === null ? `${ids.length} found · ? hidden` : `${ids.length}/${total}`}</span>
        </div>
        {ids.length === 0 ? (
          <p className="muted small empty">
            No anomalies proven yet. Write a test that fails on the broken code, then run the tests.
          </p>
        ) : (
          <div className="evidence">
            {ids.map((id, i) => {
              const bug = t.bugs.find((b) => b.id === id);
              const proven = p.proven.includes(id);
              const fixed = p.fixed.includes(id);
              return (
                <div key={id} className={`ev ${fixed ? 'fixed' : ''} ${proven ? 'proven' : 'unproven'}`}>
                  <div className="ev-top">
                    <span className="ev-num">Anomaly {String(i + 1).padStart(2, '0')}</span>
                    <span className="ev-tags">
                      {proven && <span className="tag proven">Proven</span>}
                      {fixed && <span className="tag fixed">Fixed</span>}
                    </span>
                  </div>
                  <div className="ev-body">
                    {shipped && bug ? bug.title : p.provenBy?.[id] ? <>Witness: “{p.provenBy[id]}”</> : 'Fixed, but no test proves it yet.'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {p.regressions.length > 0 && (
          <div className="regressions">
            <div className="reg-title"><Icon name="warn" size={13} /> {p.regressions.length} regression{p.regressions.length > 1 ? 's' : ''}</div>
            {p.regressions.slice(0, 4).map((r) => (
              <div key={r} className="reg">
                {r}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-title">Instruments</div>
        <div className="tools">
          {t.logs && (
            <button className="tool" disabled={busy} onClick={() => run('logs')}>
              <Icon name="scroll" size={14} /> Read logs
            </button>
          )}
          {Object.entries(t.scenarios ?? {}).map(([id, s]) => (
            <button key={id} className="tool" disabled={busy} onClick={() => run(`reproduce ${id}`)} title={s.description}>
              <Icon name="replay" size={14} /> Replay #{id}
            </button>
          ))}
          {Object.entries(t.inspect ?? {}).map(([id, s]) => (
            <button key={id} className="tool" disabled={busy} onClick={() => run(`inspect ${id}`)} title={s.description}>
              <Icon name="eye" size={14} /> Inspect {id}
            </button>
          ))}
          <button className="tool" disabled={busy} onClick={() => run('diff')}>
            <Icon name="diff" size={14} /> My changes
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-title">
          Last run{' '}
          {p.lastRun && (
            <span className="muted">
              {p.lastRun.passed} passed · {p.lastRun.failed} failed
            </span>
          )}
        </div>
        <Gauge label="Flux" kind="flux" value={p.lastRun?.flux ?? 0} max={p.lastRun?.fluxBudget ?? 2_000_000} hint="Flux: the computational work your code did" />
        <Gauge label="Aether" kind="aether" value={p.lastRun?.aether ?? 0} max={p.lastRun?.aetherBudget ?? 500_000} hint="Aether: the memory your code allocated" />
      </section>
    </>
  );
}

function ExploreBoard({ game, t, p, run }: { game: Game; t: ExploreTrial; p: TrialProgress; run: (cmd: string) => void }) {
  const [phrase, setPhrase] = useState('');
  const wrong = p.events.filter((e) => e.text.startsWith('tried passphrase')).length;
  return (
    <>
      <section className={`card lock-card ${p.unlocked ? 'open' : ''} ${wrong ? 'tried' : ''}`} key={wrong}>
        <div className="lock-art" aria-hidden="true">
          <div className="door left" />
          <div className="door right" />
          <div className="keyhole">{p.unlocked ? <Patch mood="found" size={44} /> : <Icon name="lock" size={26} />}</div>
        </div>
        {p.unlocked ? (
          <p className="ok center">The gate stands open.</p>
        ) : (
          <form
            className="lock-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (phrase.trim()) run(`unlock ${phrase}`);
            }}
          >
            <input value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="Speak the passphrase…" aria-label="Passphrase" autoComplete="off" spellCheck={false} />
            <button className="btn primary" disabled={game.busy}>
              Unlock
            </button>
          </form>
        )}
      </section>
      <section className="card">
        <div className="card-title">Instruments</div>
        <div className="tools">
          <button className="tool" onClick={() => run('git log')}>
            <Icon name="branch" size={14} /> Read the history
          </button>
          <button className="tool" onClick={() => run('ls')}>
            <Icon name="search" size={14} /> Look around
          </button>
        </div>
        <p className="muted small">{t.commits.length} commits in this repository. Not everything is in the tree.</p>
      </section>
    </>
  );
}

function PredictBoard({ game, t, p, run }: { game: Game; t: PredictTrial; p: TrialProgress; run: (cmd: string) => void }) {
  const [vals, setVals] = useState<string[]>(() => t.expected.map(() => ''));
  const ready = vals.every((v) => v.trim());
  return (
    <section className="card predict-card">
      <div className="card-title">Your prediction</div>
      <p className="muted small">What will {t.scriptFile} print? One line per box. No running it first.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) run(`predict ${vals.map((v) => v.trim()).join(' | ')}`);
        }}
      >
        {vals.map((v, i) => (
          <label key={i} className="pline">
            <span className="pnum">{i + 1}</span>
            <input
              value={v}
              onChange={(e) => setVals(vals.map((x, j) => (j === i ? e.target.value : x)))}
              aria-label={`Line ${i + 1}`}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        ))}
        <div className="row">
          <button className="btn primary" disabled={!ready || game.busy}>
            Seal prediction
          </button>
          <button type="button" className="btn ghost" disabled={!p.predicted || game.busy} onClick={() => run(`run ${t.scriptFile}`)} title={p.predicted ? '' : 'Predict first'}>
            <Icon name="play" size={13} /> Run it
          </button>
        </div>
      </form>
    </section>
  );
}

function poseFor(event: string | null): SagePose {
  if (!event) return 'idle';
  if (['regression', 'syntaxError', 'fluxExceeded', 'timeout', 'predictWrong', 'unlockWrong', 'shipNothing', 'testDeleted'].includes(event)) return 'facepalm';
  if (['allFixed', 'shipPerfect', 'shipCleared', 'predictRight', 'unlockRight'].includes(event)) return 'cheer';
  if (['bugProven', 'bugFixed', 'gitFound', 'firstTestWritten'].includes(event)) return 'cast';
  return 'idle';
}

function SagePanel({ game, t, p, run }: { game: Game; t: TrialDef; p: TrialProgress; run: (cmd: string) => void }) {
  const [q, setQ] = useState('');
  const lastHint = p.hintsUsed > 0 ? t.hints[p.hintsUsed - 1] : null;
  const next = t.hints[p.hintsUsed];
  return (
    <section className="card sage-card">
      <div className="sage-row">
        <div className="sage-portrait" key={game.sageBeat}>
          <Sage pose={poseFor(game.sageEvent)} size={78} />
          <Patch className="patch-perch" size={30} mood={game.sageEvent === 'bugProven' ? 'found' : 'flutter'} />
        </div>
        <div className="sage-text">
          <div className="who">Sage</div>
          {game.sageSays ? <Typewriter key={game.sageBeat} text={game.sageSays} /> : <span className="muted">…</span>}
        </div>
      </div>
      {lastHint && (
        <div className="hint-scroll">
          <span className="kicker">{lastHint.level}</span>
          <p>{lastHint.text}</p>
        </div>
      )}
      <div className="row">
        <button className="btn ghost small" disabled={!next || game.busy} onClick={() => run('hint')}>
          {next ? `Hint · −${next.cost} Focus` : 'No hints left'}
        </button>
      </div>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          run(`ask sage ${q}`);
          setQ('');
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask Sage something…" aria-label="Ask Sage" />
      </form>
    </section>
  );
}

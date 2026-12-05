import { Suspense, lazy, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Game, fmtTime } from '../game/game';
import { Terminal } from './Terminal';
import { SidePanel } from './SidePanel';
// The code editor is loaded the first time it's opened, keeping the first download small.
const Editor = lazy(() => import('./Editor').then((m) => ({ default: m.Editor })));

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function pickFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      file.text().then(resolve, () => resolve(null));
    };
    input.click();
  });
}

export function App() {
  const game = useMemo(() => {
    const g = new Game();
    g.hooks = { download, pickFile };
    return g;
  }, []);
  useSyncExternalStore(game.subscribe, game.getVersion);
  const [, setNow] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);

  // Clock + idle detection.
  useEffect(() => {
    const id = setInterval(() => {
      game.tick();
      setNow(Date.now());
    }, 1000);
    const onVisibility = () => (document.hidden ? game.pauseClock() : game.resumeClock());
    const onUnload = () => game.pauseClock();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [game]);

  const trial = game.trial;
  const progress = game.progress;
  const rank = game.rank();
  const elapsed = game.elapsed();
  const over = trial ? elapsed > trial.minutes * 60_000 : false;

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">DEVTRIALS</span>
        <span className="crumb">
          {trial ? (
            <>
              {trial.label} · <span className={over && !progress?.report ? 'over' : ''}>{fmtTime(elapsed)}</span>
              <span className="muted"> / {trial.minutes}:00</span>
            </>
          ) : (
            <span className="muted">THE HALL</span>
          )}
        </span>
        <span className="rank">{rank.title.toUpperCase()}</span>
        <button className="panel-toggle" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
          {panelOpen ? 'TERMINAL' : 'STATUS'}
        </button>
      </header>
      <main className={`layout ${panelOpen ? 'panel-open' : ''}`}>
        <section className="terminal-pane">
          <Terminal game={game} />
          {game.editorPath && progress && (
            <Suspense fallback={<div className="editor loading">Opening editor…</div>}>
            <Editor
              key={game.editorPath}
              path={game.editorPath}
              initial={progress.files[game.editorPath] ?? ''}
              onSave={(content) => game.saveFile(game.editorPath!, content)}
              onClose={() => game.closeEditor()}
            />
            </Suspense>
          )}
        </section>
        <aside className="side">
          <SidePanel game={game} />
        </aside>
      </main>
    </div>
  );
}

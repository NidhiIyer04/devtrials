import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Game } from '../game/game';
import { TitleScreen } from './TitleScreen';
import { MapScreen } from './MapScreen';
import { TrialScreen } from './TrialScreen';
import { Results, Toasts } from './Results';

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

  const inTrial = game.screen === 'trial' && game.trial && game.progress;

  return (
    <div className="app">
      {inTrial ? <TrialScreen key={game.trial!.id} game={game} /> : game.screen === 'map' ? <MapScreen game={game} /> : <TitleScreen game={game} />}
      {game.results && <Results game={game} />}
      <Toasts game={game} />
    </div>
  );
}

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Game } from '../game/game';
import { TitleScreen } from './TitleScreen';
import { MapScreen } from './MapScreen';
import { SeventyScreen } from './SeventyScreen';
import { TrialScreen } from './TrialScreen';
import { ProfileScreen } from './ProfileScreen';
import { BoardScreen } from './BoardScreen';
import { readAddress } from './address';
import { Results, Toasts } from './Results';
import { download } from './download';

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

  // Links to a profile: #p=… holds a shared one, #u=… names a player on the leaderboard.
  useEffect(() => {
    const open = () => {
      const who = readAddress(location.hash);
      if (who) game.visit(who);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [game]);
  const visiting = game.visiting;
  useEffect(() => {
    if (!visiting && readAddress(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  }, [visiting, game.screen]);

  const inTrial = game.screen === 'trial' && game.trial && game.progress;

  return (
    <div className="app">
      {inTrial ? <TrialScreen key={game.trial!.id} game={game} /> : game.screen === 'map' ? <MapScreen game={game} /> : game.screen === 'seventy' ? <SeventyScreen game={game} /> : game.screen === 'profile' ? <ProfileScreen game={game} /> : game.screen === 'board' ? <BoardScreen game={game} /> : <TitleScreen game={game} />}
      {game.results && <Results game={game} />}
      <Toasts game={game} />
    </div>
  );
}

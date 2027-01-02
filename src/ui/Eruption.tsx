import type { Game } from '../game/game';
import { Valley, SageScene } from './art';
import { spoken, useDialog, useMedia } from './fx';

const TIMES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** The other big moment: something that worked is broken, again, and the mountain goes off. */
export function Eruption({ game, onShowChanges }: { game: Game; onShowChanges: () => void }) {
  return game.eruption ? <EruptionDialog key={game.eruption.at} game={game} onShowChanges={onShowChanges} /> : null;
}

function EruptionDialog({ game, onShowChanges }: { game: Game; onShowChanges: () => void }) {
  const phone = useMedia('(max-width: 760px), (max-aspect-ratio: 1/1)');
  const ref = useDialog<HTMLDivElement>(() => game.dismissEruption());
  const { broke, count } = game.eruption!;
  return (
    <div className="eruption" ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="erupt-title" aria-describedby="erupt-what">
      <div className="erupt-scene">{phone ? <SageScene mood="volcano" hot /> : <Valley mood="volcano" hot />}</div>
      <div className="erupt-text">
        <h2 id="erupt-title">That WORKED a minute ago</h2>
        <p id="erupt-what">
          <b>That makes {TIMES[count] ?? count} regressions. The new one:</b>
          <br />
          {broke}
        </p>
        <div className="erupt-actions">
          <button
            className="btn moon big"
            data-autofocus
            onClick={() => {
              game.dismissEruption();
              onShowChanges();
            }}
          >
            See what I changed
          </button>
          <button className="btn line big" onClick={() => game.dismissEruption()}>
            Back to the code
          </button>
        </div>
      </div>
      <p className="bubble erupt-says">{spoken(game.sageSays)}</p>
    </div>
  );
}

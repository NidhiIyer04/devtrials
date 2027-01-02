import { useMemo } from 'react';
import type { Game } from '../game/game';
import { findTrial } from '../trials';
import { Valley, ValleyPhone } from './art';
import { StreakPanel, sceneCard, type NodeState } from './cards';
import { Typewriter, spoken, useMedia } from './fx';
import { REPO } from '../board/submission';
import { REALM } from './realm';
import { hereNode, nextTrial, nodeState } from './status';

/** Where the first cards sit on the beard: [card, x, y, width, caption]. */
const DESK: [string, number, number, number, boolean][] = [
  ['forge', 862, 616, 38, false],
  ['library', 742, 662, 46, false],
  ['market', 552, 690, 66, true],
  ['gate', 352, 706, 74, true],
];
const PHONE: [string, number, number, number, boolean][] = [
  ['library', 290, 462, 42, false],
  ['market', 176, 440, 54, false],
  ['gate', 66, 446, 50, false],
];

export function TitleScreen({ game }: { game: Game }) {
  const phone = useMedia('(max-width: 760px), (max-aspect-ratio: 1/1)');
  const started = Object.keys(game.state.progress);
  const last = game.state.activeTrial ?? started[started.length - 1];
  const lastTrial = last ? findTrial(last) : undefined;
  // Carry on with the last trial, unless it's finished and there is another to play.
  const resume = lastTrial && game.state.progress[lastTrial.id]?.cleared ? (nextTrial(game) ?? lastTrial) : lastTrial;
  const here = hereNode(game).id;
  const states = REALM.map((n) => nodeState(game, n)).join();

  const cards = useMemo(() => {
    const st = states.split(',') as NodeState[];
    return (phone ? PHONE : DESK)
      .map(([id, x, y, w, cap]) => {
        const i = REALM.findIndex((n) => n.id === id);
        return sceneCard(REALM[i], st[i], id === here, x, y, w, cap);
      })
      .join('');
  }, [phone, states, here]);

  return (
    <div className="screen title-screen">
      {phone ? <ValleyPhone mood={game.sageMood} extra={cards} /> : <Valley mood={game.sageMood} cards={cards} walkerX={here === 'gate' ? 462 : 664} walkerY={here === 'gate' ? 826 : 806} />}

      <main className="title-stage">
        <h1 className="wordmark">
          Dev
          <br />
          Trials
        </h1>
        <p className="title-line">Broken code. Hidden bugs. Prove every one.</p>
        {resume ? (
          <button className="btn red big" onClick={() => void game.execute(`start ${resume.code}`)}>
            Continue: {resume.title}
          </button>
        ) : (
          <button className="btn red big" onClick={() => void game.execute('start G1')}>
            Begin at the Gate
          </button>
        )}
        <nav className="title-links" aria-label="More">
          <button className="link-btn" onClick={() => game.setScreen('map')}>
            Climb the beard
          </button>
          <button className="link-btn" onClick={() => game.setScreen('seventy')}>
            The 75
          </button>
          <button className="link-btn" onClick={() => game.setScreen('profile')}>
            My profile
          </button>
          <button className="link-btn" onClick={() => game.setScreen('board')}>
            Leaderboard
          </button>
          <a className="link-btn" href={`${import.meta.env.BASE_URL}how/`}>
            Watch how it works
          </a>
        </nav>
        <StreakPanel activity={game.state.activity} />
      </main>

      {game.sageSays && (
        <p className="bubble title-says" aria-live="polite">
          <Typewriter key={game.sageBeat} text={spoken(game.sageSays)} speed={20} />
        </p>
      )}

      <footer className="title-foot">
        Designed and directed by Nidhi Iyer · built with AI pair-programming ·{' '}
        <a href={REPO} target="_blank" rel="noreferrer">
          see the code
        </a>
      </footer>
    </div>
  );
}

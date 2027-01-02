import type { Game } from '../game/game';
import { findTrial } from '../trials';
import { Icon, Patch, Sage } from './art';
import { CandleWall, CircleCard } from './cards';
import { Embers, Typewriter } from './fx';
import { REALM } from './realm';

const REPO = 'https://github.com/NidhiIyer04/devtrials';

export function TitleScreen({ game }: { game: Game }) {
  const started = Object.keys(game.state.progress);
  const last = game.state.activeTrial ?? started[started.length - 1];
  const resume = last ? findTrial(last) : undefined;
  const firstTime = started.length === 0;
  const rank = game.rank();
  const wall = (ids: string[]) => ids.map((id) => REALM.find((n) => n.id === id)!);

  return (
    <div className="screen title-screen">
      <div className="hall-depth" aria-hidden="true">
        <div className="hall-wall left">
          {wall(['gate', 'library', 'mirror']).map((n) => (
            <div className="hung" key={n.id}>
              <CircleCard node={n} sealed={!n.trials.length} />
            </div>
          ))}
        </div>
        <div className="hall-wall right">
          {wall(['market', 'watchtower', 'nightwatch']).map((n) => (
            <div className="hung" key={n.id}>
              <CircleCard node={n} sealed={!n.trials.length} />
            </div>
          ))}
        </div>
        <div className="hall-floor" />
      </div>
      <Embers density={46} />

      <main className="title-stage">
        <h1 className="wordmark">
          Dev<span>Trials</span>
        </h1>
        <p className="title-line">Broken code. Hidden bugs. Prove every one.</p>

        <div className="title-cast">
          <div className="title-sage">
            <Patch className="patch-hover" size={54} />
            <Sage pose={game.sageBeat % 2 ? 'cast' : 'idle'} size={150} />
          </div>
          {game.sageSays && (
            <p className="sage-says" aria-live="polite">
              <Typewriter text={game.sageSays} speed={20} />
            </p>
          )}
        </div>

        <nav className="title-actions" aria-label="Start">
          {firstTime ? (
            <button className="btn primary big" onClick={() => void game.execute('start G1')}>
              Begin at the Gate
            </button>
          ) : (
            resume && (
              <button className="btn primary big" onClick={() => void game.execute(`start ${resume.code}`)}>
                Continue: {resume.title}
              </button>
            )
          )}
          <div className="title-links">
            <button className="link-btn" onClick={() => game.setScreen('map')}>
              Walk the gallery
            </button>
            <button className="link-btn" onClick={() => void game.execute('import')}>
              Load a save
            </button>
            <a className="link-btn" href={`${import.meta.env.BASE_URL}how/`}>
              Watch how it works
            </a>
            <a className="link-btn" href={REPO} target="_blank" rel="noreferrer">
              See the code <Icon name="branch" size={14} />
            </a>
          </div>
        </nav>

        <section className="title-streak" aria-label="Your streak">
          <CandleWall activity={game.state.activity} weeks={20} />
          <p className="rank-line">
            {rank.title} · {rank.detail}
          </p>
        </section>
      </main>

      <footer className="title-foot">
        Designed and directed by Nidhi Iyer · built with AI pair-programming · open source, runs entirely in your browser
      </footer>
    </div>
  );
}

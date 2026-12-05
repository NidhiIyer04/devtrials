import type { Game } from '../game/game';
import { findTrial } from '../trials';
import { Embers, SageSigil, Typewriter } from './fx';

export function TitleScreen({ game }: { game: Game }) {
  const rank = game.rank();
  const started = Object.keys(game.state.progress);
  const last = game.state.activeTrial ?? started[started.length - 1];
  const resume = last ? findTrial(last) : undefined;
  const firstTime = started.length === 0;

  return (
    <div className="screen title-screen">
      <Embers density={80} />
      <div className="vignette" />
      <div className="title-inner">
        <div className="sigil-wrap">
          <SageSigil beat={game.sageBeat} size={110} />
        </div>
        <p className="kicker">The Order of Trials</p>
        <h1 className="logo">
          <span>DEV</span>
          <span className="logo-accent">TRIALS</span>
        </h1>
        <p className="tagline">Broken systems. Hidden bugs. Prove everything.</p>

        <nav className="title-menu">
          {firstTime ? (
            <button className="menu-item primary" onClick={() => void game.execute('start G1')}>
              <span className="mi-label">Begin the Trials</span>
              <span className="mi-sub">Start at the Gate</span>
            </button>
          ) : (
            resume && (
              <button className="menu-item primary" onClick={() => void game.execute(`start ${resume.code}`)}>
                <span className="mi-label">Continue</span>
                <span className="mi-sub">
                  {resume.label} · {resume.title}
                </span>
              </button>
            )
          )}
          <button className="menu-item" onClick={() => game.setScreen('map')}>
            <span className="mi-label">The Realm</span>
            <span className="mi-sub">Choose a trial</span>
          </button>
          <button className="menu-item" onClick={() => void game.execute('import')}>
            <span className="mi-label">Load a save</span>
            <span className="mi-sub">From another device</span>
          </button>
        </nav>

        {game.sageSays && (
          <div className="title-sage">
            <span className="who">Sage</span>
            <Typewriter text={game.sageSays} speed={22} />
          </div>
        )}

        <div className="title-foot">
          <span className="rank-chip">
            <span className="rank-gem" /> {rank.title} · {rank.detail}
          </span>
          <span className="muted">Open source · runs entirely in your browser</span>
        </div>
      </div>
    </div>
  );
}

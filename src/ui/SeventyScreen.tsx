import { useState } from 'react';
import type { Game } from '../game/game';
import { findTrial } from '../trials';
import { LOOPS, SEVENTY_FIVE, type ListedTrial, type Loop, type Topic } from '../trials/seventyFive';
import { Icon, SeventyHero } from './art';
import { useMedia } from './fx';
import { nextTrial, trialState } from './status';

const ALL = SEVENTY_FIVE.flatMap((t) => t.trials);
const PLAYABLE = ALL.filter((t) => t.play).length;

export function SeventyScreen({ game }: { game: Game }) {
  const phone = useMedia('(max-width: 700px)');
  const [loop, setLoop] = useState<Loop | null>(null);
  const next = nextTrial(game);
  const stateOf = (t: ListedTrial) => {
    const def = t.play ? findTrial(t.play) : undefined;
    return def ? trialState(game, def) : 'planned';
  };
  const cleared = ALL.filter((t) => stateOf(t) === 'cleared').length;
  const topics = SEVENTY_FIVE.filter((t) => !loop || t.loops.includes(loop));

  const list = (topic: Topic) => (
    <ul className="s-list">
      {topic.trials.map((t) => {
        const s = stateOf(t);
        const body = (
          <>
            <span className={`s-dot ${s}`}>{s === 'cleared' && <Icon name="check" size={14} />}</span>
            <span className="s-text">
              <b>{t.name}</b>
              <span>{t.skill}</span>
            </span>
          </>
        );
        return (
          <li key={t.name}>
            {t.play ? (
              <button className={`s-row play ${next?.code === t.play ? 'next' : ''}`} onClick={() => void game.execute(`start ${t.play}`)}>
                {body}
                <span className="tag deep">{s === 'cleared' ? 'Again' : s === 'new' ? 'Play' : 'Return'}</span>
              </button>
            ) : (
              <div className="s-row planned">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );

  const count = (topic: Topic) => `${topic.trials.filter((t) => stateOf(t) === 'cleared').length}/${topic.trials.length}`;
  const bar = (topic: Topic) => (
    <span className="s-bar" aria-hidden="true">
      {[...topic.trials]
        .sort((a, b) => Number(stateOf(b) === 'cleared') - Number(stateOf(a) === 'cleared'))
        .map((t) => (
          <i key={t.name} className={stateOf(t) === 'cleared' ? 'on' : ''} />
        ))}
    </span>
  );

  return (
    <div className="screen seventy-screen">
      <header className="topbar">
        <button className="bar-btn" onClick={() => game.setScreen('title')}>
          <Icon name="back" size={18} /> DevTrials
        </button>
        <span className="bar-title">The 75</span>
        <div className="bar-right">
          <button className="bar-btn" onClick={() => game.setScreen('map')}>
            The Realm
          </button>
          <b>{cleared}/75</b>
        </div>
      </header>
      <div className="seventy-scroll">
        <section className="seventy-hero">
          <SeventyHero mood={cleared === PLAYABLE ? 'proud' : 'grumpy'} />
          <div className="seventy-lead">
            <h1>
              The
              <br />
              DevTrials 75
            </h1>
            <p>Everything a modern interview can ask for, from git to system design to AI. You learn each one by doing it, not by reading about it.</p>
            <div className="seventy-go">
              {next && (
                <button className="btn red big" onClick={() => void game.execute(`start ${next.code}`)}>
                  {trialState(game, next) === 'new' ? 'Start' : 'Continue'}: {next.title}
                </button>
              )}
              <b>{cleared} of 75 cleared</b>
            </div>
          </div>
          <p className="bubble seventy-says">Seventy-five. I did count. I had nine hundred years.</p>
        </section>

        <main className="seventy-body">
          <p className="seventy-honest">
            <b>{PLAYABLE} are ready to play today.</b> The others are planned and being built one by one, so you can see where this is going.
          </p>
          <div className="seventy-filter" role="group" aria-label="Show what matters for">
            <b>Show what matters for</b>
            <button className={`btn small ${loop ? 'line-ink' : 'ink'}`} aria-pressed={!loop} onClick={() => setLoop(null)}>
              Everything
            </button>
            {LOOPS.map((l) => (
              <button key={l.id} className={`btn small ${loop === l.id ? 'ink' : 'line-ink'}`} aria-pressed={loop === l.id} onClick={() => setLoop(l.id)}>
                {l.name}
              </button>
            ))}
          </div>

          <div className="topics">
            {topics.map((t, i) =>
              phone ? (
                <details key={t.name} className="topic" open={i < 2}>
                  <summary>
                    <h2>{t.name}</h2>
                    {bar(t)}
                    <b>{count(t)}</b>
                  </summary>
                  {list(t)}
                </details>
              ) : (
                <section key={t.name} className="topic">
                  <div className="topic-head">
                    <h2>{t.name}</h2>
                    <b>{count(t)}</b>
                  </div>
                  <p>{t.why}</p>
                  {bar(t)}
                  {list(t)}
                </section>
              ),
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

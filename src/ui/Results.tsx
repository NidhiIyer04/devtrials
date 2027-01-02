import type { ReactNode } from 'react';
import { fmtTime, type Game, type Toast } from '../game/game';
import { TRIALS, findTrial } from '../trials';
import type { BugStatus } from '../game/state';
import { Icon, Lantern, SageScene } from './art';
import { CountUp, spoken, useDialog } from './fx';

const BUG_TAG: Record<BugStatus, [string, string]> = {
  'fixed-proven': ['Proven and fixed', 'moss'],
  fixed: ['Fixed, unproven', 'gold'],
  proven: ['Proven, not fixed', 'gold'],
  escaped: ['Escaped', 'deep'],
};

const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six'];

export function Results({ game }: { game: Game }) {
  const r = game.results!;
  const t = findTrial(r.trialId);
  const next = t ? TRIALS[TRIALS.indexOf(t) + 1] : undefined;
  const grade = r.score >= 90 ? 'S' : r.score >= 75 ? 'A' : r.score >= 60 ? 'B' : r.score >= 40 ? 'C' : 'D';
  const left = r.bugs?.filter((b) => b.status === 'escaped' || b.status === 'proven').length ?? 0;
  const ref = useDialog<HTMLDivElement>(() => game.closeResults());
  // The time and regressions have their own place in the layout.
  const stats = r.stats?.filter((s) => s.label !== 'Time' && s.label !== 'Regressions');

  return (
    <div className={`results ${r.cleared ? 'cleared' : 'shipped'}`} role="dialog" aria-modal="true" aria-label="Trial report" ref={ref}>
      <div className="results-sage">
        <SageScene mood={r.cleared ? 'proud' : game.sageMood} hot={!r.cleared} />
        <p className="results-stamp">{r.cleared ? 'Trial cleared' : 'Shipped. Broken.'}</p>
        <p className="bubble">{spoken(game.sageSays)}</p>
      </div>

      <section className="report">
        <div className="report-head">
          <div className="grade" aria-label={`Grade ${grade}`}>
            {grade}
          </div>
          <div className="report-name">
            <h2>{t?.title}</h2>
            <span>Engineering report · {t?.label}</span>
          </div>
          <div className="report-score">
            <b>
              <CountUp to={r.score} />
              <small> / 100</small>
            </b>
            <span>
              {fmtTime(r.elapsedMs)} of {t?.minutes}:00
            </span>
          </div>
        </div>

        {r.signals && r.signals.length > 0 && (
          <div className="signals">
            {r.signals.map((s, i) => (
              <div key={s.label}>
                <div>
                  <b>{s.label}</b>
                  <span>{s.level}</span>
                </div>
                <div className="sig-track">
                  <div className={s.ratio >= 0.7 ? '' : s.ratio >= 0.4 ? 'mid' : 'low'} style={{ width: `${Math.round(s.ratio * 100)}%`, animationDelay: `${0.2 + i * 0.08}s` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {r.bugs && r.bugs.length > 0 && (
          <div className="rbugs">
            <h3>What was hiding</h3>
            {r.bugs.map((b) => (
              <details key={b.title}>
                <summary>
                  <span>{b.title}</span>
                  <span className={`tag ${BUG_TAG[b.status][1]}`}>{BUG_TAG[b.status][0]}</span>
                </summary>
                <p>{b.explanation}</p>
              </details>
            ))}
            {r.regressions?.map((x) => (
              <div key={x} className="rbug-row">
                <span>{x}</span>
                <span className="tag deep">Regression shipped</span>
              </div>
            ))}
          </div>
        )}

        {stats && (
          <dl className="rstats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {r.timeline && r.timeline.length > 0 && (
          <details className="timeline">
            <summary>Your investigation, step by step</summary>
            <ol>
              {r.timeline.map((e, i) => (
                <li key={i}>
                  <b>{fmtTime(e.t)}</b> {e.text}
                </li>
              ))}
            </ol>
          </details>
        )}

        <div className="results-actions">
          {r.cleared && next ? (
            <button className="btn red" data-autofocus onClick={() => void game.execute(`start ${next.code}`)}>
              Next: {next.title}
            </button>
          ) : (
            !r.cleared && (
              <button className="btn red" data-autofocus onClick={() => game.closeResults()}>
                {left > 0 ? `Catch the other ${left === 1 ? 'one' : (WORDS[left] ?? left)}` : 'Back to the code'}
              </button>
            )
          )}
          <button className={`btn ${r.cleared && !next ? 'red' : 'line-ink'}`} onClick={() => game.setScreen('map')}>
            Back to the Realm
          </button>
          {r.cleared && (
            <button className="btn line-ink" onClick={() => game.closeResults()}>
              Keep working
            </button>
          )}
          {r.cleared ? (
            <button className="btn line-ink" onClick={() => game.setScreen('profile')}>
              Share my profile
            </button>
          ) : (
            <button className="btn line-ink" onClick={() => void game.execute('export')}>
              Export my save
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

const TOAST_ICON: Record<Toast['kind'], ReactNode> = {
  proven: <Icon name="check" size={22} />,
  fixed: <Icon name="check" size={22} />,
  regression: <Icon name="warn" size={22} />,
  cleared: <Icon name="flag" size={22} />,
  rank: <Icon name="flag" size={22} />,
  unlock: <Icon name="check" size={22} />,
  streak: <Lantern size={20} />,
  badge: <Icon name="star" size={22} />,
  info: <Icon name="check" size={22} />,
};

export function Toasts({ game }: { game: Game }) {
  if (game.reveal || game.eruption || game.results) return null;
  return (
    <div className="toasts" aria-live="polite">
      {game.toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          {TOAST_ICON[t.kind]}
          <div>
            <b>{t.title}</b>
            {t.text && <p>{t.text}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

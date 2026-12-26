import type { ReactNode } from 'react';
import { fmtTime, type Game } from '../game/game';
import { TRIALS, findTrial } from '../trials';
import type { BugStatus } from '../game/state';
import { CountUp } from './fx';
import { Candle, Icon } from './art';

const BUG_LABEL: Record<BugStatus, string> = {
  'fixed-proven': 'Proven & fixed',
  fixed: 'Fixed, unproven',
  proven: 'Proven, not fixed',
  escaped: 'Escaped',
};

export function Results({ game }: { game: Game }) {
  const r = game.results!;
  const t = findTrial(r.trialId);
  const next = t ? TRIALS[TRIALS.indexOf(t) + 1] : undefined;
  const grade = r.score >= 90 ? 'S' : r.score >= 75 ? 'A' : r.score >= 60 ? 'B' : r.score >= 40 ? 'C' : 'D';

  return (
    <div className="results-backdrop" role="dialog" aria-modal="true" aria-label="Trial report">
      <div className={`results ${r.cleared ? 'cleared' : 'shipped'}`}>
        <div className="stamp">{r.cleared ? 'Trial cleared' : 'Shipped'}</div>
        <p className="kicker">
          {t?.label} · Engineering report
        </p>
        <h2>{t?.title}</h2>

        <div className="score-row">
          <div className={`grade g-${grade}`}>{grade}</div>
          <div className="score">
            <span className="num">
              <CountUp to={r.score} />
            </span>
            <span className="muted">/ 100</span>
          </div>
          <div className="time">
            <span className="muted small">Time</span>
            <span>{fmtTime(r.elapsedMs)}</span>
          </div>
        </div>

        {r.signals && r.signals.length > 0 && (
          <div className="signals">
            {r.signals.map((s, i) => (
              <div key={s.label} className="signal">
                <div className="sig-head">
                  <span>{s.label}</span>
                  <span className="muted">{s.level}</span>
                </div>
                <div className="sig-track">
                  <div className="sig-fill" style={{ width: `${Math.round(s.ratio * 100)}%`, animationDelay: `${0.3 + i * 0.12}s` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {r.bugs && r.bugs.length > 0 && (
          <div className="rbugs">
            <div className="card-title">Anomalies</div>
            {r.bugs.map((b) => (
              <details key={b.title} className={`rbug ${b.status}`}>
                <summary>
                  <span className="rb-title">{b.title}</span>
                  <span className={`tag ${b.status}`}>{BUG_LABEL[b.status]}</span>
                </summary>
                <p>{b.explanation}</p>
              </details>
            ))}
          </div>
        )}

        {r.regressions && r.regressions.length > 0 && (
          <div className="regressions">
            <div className="reg-title">⚠ Regressions shipped</div>
            {r.regressions.map((x) => (
              <div key={x} className="reg">
                {x}
              </div>
            ))}
          </div>
        )}

        {r.stats && (
          <div className="rstats">
            {r.stats.map((s) => (
              <div key={s.label}>
                <span className="muted small">{s.label}</span>
                <span>{s.value}</span>
              </div>
            ))}
          </div>
        )}

        {r.timeline && r.timeline.length > 0 && (
          <details className="timeline">
            <summary>Your investigation, step by step</summary>
            <ol>
              {r.timeline.map((e, i) => (
                <li key={i}>
                  <span className="muted">{fmtTime(e.t)}</span> {e.text}
                </li>
              ))}
            </ol>
          </details>
        )}

        <div className="row results-actions">
          <button className="btn ghost" onClick={() => game.closeResults()}>
            Keep working
          </button>
          <button className="btn ghost" onClick={() => game.setScreen('map')}>
            The Realm
          </button>
          {r.cleared && next && (
            <button className="btn primary" onClick={() => void game.execute(`start ${next.code}`)}>
              Next: {next.title} <Icon name="play" size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const TOAST_ICON: Record<string, ReactNode> = {
  proven: <Icon name="eye" size={16} />,
  fixed: <Icon name="check" size={16} />,
  regression: <Icon name="warn" size={16} />,
  cleared: <Icon name="star" size={16} />,
  rank: <Icon name="star" size={16} />,
  unlock: <Icon name="lock" size={16} />,
  streak: <Candle size={9} />,
  info: <Icon name="hint" size={16} />,
};

export function Toasts({ game }: { game: Game }) {
  return (
    <div className="toasts" aria-live="polite">
      {game.toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          <span className="t-icon">{TOAST_ICON[t.kind]}</span>
          <div>
            <div className="t-title">{t.title}</div>
            {t.text && <div className="t-text">{t.text}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

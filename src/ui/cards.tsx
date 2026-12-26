import type { ReactNode } from 'react';
import { activityGrid, computeStreak } from '../game/state';
import { Candle, CardBack, CardFrame } from './art';
import type { RealmNode } from './realm';

const BASE = import.meta.env.BASE_URL;

/** A Circle's tarot card: 1909 art (or the player's own set) in a gold frame, tinted for night. */
export function CircleCard({ node, sealed = false, children }: { node: RealmNode; sealed?: boolean; children?: ReactNode }) {
  if (sealed) {
    return (
      <CardFrame back tone="dim">
        <CardBack />
        {children}
      </CardFrame>
    );
  }
  return (
    <CardFrame numeral={node.numeral} title={node.name.replace(/^The /, '')}>
      <img className="card-img" src={`${BASE}art/cards/${node.id}.jpg`} alt="" loading="lazy" decoding="async" draggable={false} />
      {children}
    </CardFrame>
  );
}

/** The streak as a wall of candles: one per day, lit on days you practised. */
export function CandleWall({ activity, weeks = 18, compact = false }: { activity?: Record<string, number>; weeks?: number; compact?: boolean }) {
  const grid = activityGrid(activity, weeks);
  const s = computeStreak(activity);
  const label = (k: string, n: number) => {
    const d = new Date(`${k}T12:00:00`);
    const when = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    return n ? `${when}: practised (${n} ${n === 1 ? 'run' : 'runs'})` : `${when}: no practice`;
  };
  return (
    <div className={`candle-wall ${compact ? 'compact' : ''}`}>
      <div className="streak-numbers">
        <div className="sn-main">
          <Candle lit={s.current > 0} size={compact ? 12 : 16} />
          <span className="num">{s.current}</span>
          <span>day streak</span>
        </div>
        {!compact && (
          <div className="sn-side">
            <span>
              <b>{s.longest}</b> longest
            </span>
            <span>
              <b>{s.total}</b> days practised
            </span>
          </div>
        )}
      </div>
      <div className="wall" role="img" aria-label={`Practice over the last ${weeks} weeks: ${s.total} days, current streak ${s.current}`}>
        {grid.map((col, i) => (
          <div className="wall-col" key={i}>
            {col.map((c) => (
              <span key={c.key} className={`wick ${c.future ? 'future' : c.count ? (c.count > 4 ? 'lit hot' : 'lit') : ''}`} title={c.future ? undefined : label(c.key, c.count)} />
            ))}
          </div>
        ))}
      </div>
      {!compact && <p className="wall-note">{s.activeToday ? 'Today’s candle is lit.' : s.current ? 'Run your tests today to keep the flame.' : 'Run tests or clear a trial to light a candle.'}</p>}
    </div>
  );
}

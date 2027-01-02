import { activityGrid, computeStreak } from '../game/state';
import { CardBack, Icon, Lantern } from './art';
import type { RealmNode } from './realm';

const BASE = import.meta.env.BASE_URL;

/** The last three Circles stay face down: a mystery, even on the map. */
const FACE_DOWN = ['observatory', 'nightwatch', 'grand'];

export type NodeState = 'cleared' | 'open' | 'sealed';

export const cardImage = (id: string, open: boolean) => `${BASE}art/cards/${id}${open ? '' : '-sealed'}.jpg`;

/** A Circle's tarot card: the 1909 art in this world's colours. Sealed cards are dimmed by night. */
export function CircleCard({ node, state, here = false }: { node: RealmNode; state: NodeState; here?: boolean }) {
  const down = FACE_DOWN.includes(node.id);
  return (
    <span className={`tarot ${state} ${here ? 'here' : ''}`}>
      {down ? <CardBack /> : <img src={cardImage(node.id, state !== 'sealed')} alt="" loading="lazy" decoding="async" draggable={false} />}
      {state === 'cleared' && (
        <span className="cleared-seal">
          <Icon name="check" size={20} />
        </span>
      )}
    </span>
  );
}

/** The practice grid: one square per day, lit when you ran tests or cleared a trial. */
export function LanternGrid({ activity, weeks = 20, until }: { activity?: Record<string, number>; weeks?: number; until?: string }) {
  // A shared profile ends on the day it was made, and only knows roughly how busy each day was.
  const end = until ? new Date(`${until}T12:00:00`) : undefined;
  const grid = activityGrid(activity, weeks, end);
  const s = computeStreak(activity, end);
  const label = (k: string, n: number) => {
    const d = new Date(`${k}T12:00:00`);
    const when = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    if (until) return `${when}: ${n ? 'practised' : 'no practice'}`;
    return n ? `${when}: practised (${n} ${n === 1 ? 'run' : 'runs'})` : `${when}: no practice`;
  };
  return (
    <div className="lantern-grid" role="img" aria-label={`Practice over the last ${weeks} weeks: ${s.total} days, current streak ${s.current}`}>
      {grid.map((col, i) => (
        <div className="lg-col" key={i}>
          {col.map((c) => (
            <i key={c.key} className={c.future ? 'future' : c.count > 8 ? 'l3' : c.count > 3 ? 'l2' : c.count ? 'l1' : ''} title={c.future ? undefined : label(c.key, c.count)} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function StreakPanel({ activity }: { activity?: Record<string, number> }) {
  const s = computeStreak(activity);
  return (
    <section className="title-streak" aria-label="Your streak">
      <div className="streak-main">
        <Lantern lit={s.activeToday} size={34} />
        <span className="num">{s.current}</span>
        <span>day streak</span>
      </div>
      <div className="streak-side">
        <LanternGrid activity={activity} />
        <p>
          Longest {s.longest} · {s.total} {s.total === 1 ? 'day' : 'days'} practised ·{' '}
          {s.activeToday ? "Today's lantern is lit" : 'Run tests to light today'}
        </p>
      </div>
    </section>
  );
}

export function StreakChip({ activity }: { activity?: Record<string, number> }) {
  const s = computeStreak(activity);
  return (
    <span className="streak-chip">
      <Lantern lit={s.activeToday} size={16} /> {s.current}
      <span className="wide-only"> day streak</span>
    </span>
  );
}

/** A card drawn inside an SVG scene, for the beard on the home screen. */
export function sceneCard(node: RealmNode, state: NodeState, here: boolean, x: number, y: number, w: number, caption = true): string {
  const h = w * 1.69;
  const p = Math.max(3, w * 0.045);
  const open = state !== 'sealed';
  const label = here ? 'You are here' : node.name;
  const cw = label.length * 7.4 + 18;
  return `<g transform="translate(${x} ${y})"><rect x="${here ? -p : -1.5}" y="${here ? -p : -1.5}" width="${w + (here ? 2 * p : 3)}" height="${h + (here ? 2 * p : 3)}" rx="${w * 0.1}" fill="${here ? '#e2472c' : '#16302c'}"/><rect width="${w}" height="${h}" rx="${w * 0.07}" fill="${open ? '#fff6dc' : '#14524b'}"/><image href="${cardImage(node.id, open)}" x="${p}" y="${p}" width="${w - 2 * p}" height="${h - 2 * p}" preserveAspectRatio="xMidYMid slice"/>${
    state === 'cleared' ? `<g transform="translate(${w - 4} ${h - 4})"><circle r="14" fill="#b8321d"/><path d="M-6 0l4 5L7 -5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''
  }${
    caption
      ? `<g transform="translate(${w / 2} ${h + 20})"><rect x="${-cw / 2}" y="-11" width="${cw}" height="24" rx="5" fill="${here ? '#b8321d' : '#16302c'}"/><text y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${label}</text></g>`
      : ''
  }</g>`;
}

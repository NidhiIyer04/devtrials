import { useEffect, useMemo, useRef, useState } from 'react';
import type { Game } from '../game/game';
import { COMING_SOON, type TrialDef } from '../trials';
import { BeardMap, Icon, Patch, Sage } from './art';
import { CircleCard, StreakChip } from './cards';
import { reducedMotion, spoken, useDialog, useMedia } from './fx';
import { PATHS, REALM, type RealmNode } from './realm';
import { TRIAL_LABEL, hereNode, nodeState, nodeTrials, trialState } from './status';
import { REPO } from '../board/submission';

// The drawing is 1440 × 2860. Cards are placed on it in the same units, then turned into percentages.
const MAP_W = 1440;
const MAP_H = 2860;
const CARD_W = 132;
const CARD_H = 223;
const mapX = (n: RealmNode) => 720 + (n.x - 300) * 2.05;
const mapY = (n: RealmNode) => 690 + (n.y - 100) * 2.3;

const TRAILS = `<g fill="none" stroke="#16302c" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round">${PATHS.map(([from, to]) => {
  const [a, b] = [from, to].map((id) => REALM.find((n) => n.id === id)!);
  const [x1, y1, x2, y2] = [mapX(a), mapY(a) + CARD_H / 2, mapX(b), mapY(b) + CARD_H / 2];
  const mid = (y1 + y2) / 2;
  return `<path d="M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}" ${from === 'gate' ? 'stroke="#b8321d"' : 'opacity=".55"'}/>`;
}).join('')}</g>`;

export function MapScreen({ game }: { game: Game }) {
  const flat = useMedia('(max-width: 900px)');
  const [sel, setSel] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const here = hereNode(game).id;
  const node = sel ? REALM.find((n) => n.id === sel) : undefined;

  // You arrive where you left off, and climb from there.
  useEffect(() => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>('.stop.here');
    if (!el || !card || flat) return;
    el.scrollTop += card.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom + el.clientHeight * 0.14;
  }, [flat]);

  const enter = (code: string) => {
    if (reducedMotion()) return void game.execute(`start ${code}`);
    setEntering(true);
    window.setTimeout(() => void game.execute(`start ${code}`), 420);
  };

  const stops = REALM.map((n) => (
    <Stop key={n.id} game={game} node={n} here={n.id === here} flat={flat} says={!flat && n.id === here ? game.sageSays : ''} onOpen={() => setSel(n.id)} />
  ));

  return (
    <div className={`screen map-screen ${flat ? 'flat' : 'climb'}`}>
      <header className="topbar">
        <button className="bar-btn" onClick={() => game.setScreen('title')}>
          <Icon name="back" size={18} /> DevTrials
        </button>
        <h1>The Realm</h1>
        <div className="bar-right">
          <button className="bar-btn" onClick={() => game.setScreen('seventy')}>
            The 75
          </button>
          <StreakChip activity={game.state.activity} />
          <span className="tag moon wide-only">{game.rank().title}</span>
        </div>
      </header>

      <div className="map-scroll" ref={scroller}>
        {flat ? (
          <>
            <div className="flat-sage" aria-hidden="true">
              <Sage mood={game.sageMood} beard />
            </div>
            <p className="bubble flat-says">{spoken(game.sageSays)}</p>
            <div className="card-wall">{stops}</div>
          </>
        ) : (
          <div className="map-track">
            <BeardMap mood={game.sageMood} extra={TRAILS} />
            {stops}
          </div>
        )}
      </div>

      {node && <Plate game={game} node={node} entering={entering} onClose={() => setSel(null)} onEnter={enter} />}
    </div>
  );
}

function Stop({ game, node, here, flat, says, onOpen }: { game: Game; node: RealmNode; here: boolean; flat: boolean; says: string; onOpen: () => void }) {
  const st = nodeState(game, node);
  const pos = useMemo(
    () => (flat ? undefined : { left: `${((mapX(node) - CARD_W / 2) / MAP_W) * 100}%`, top: `${(mapY(node) / MAP_H) * 100}%`, width: `${(CARD_W / MAP_W) * 100}%` }),
    [flat, node],
  );
  const status = st === 'cleared' ? 'Cleared' : st === 'open' ? 'Open' : 'Sealed';
  return (
    <div className={`stop ${st} ${here ? 'here' : ''}`} style={pos}>
      <button className="stop-btn" onClick={onOpen} aria-label={`${node.name}: ${node.discipline}${st === 'open' ? '' : `, ${status.toLowerCase()}`}`}>
        <CircleCard node={node} state={st} here={here} />
        <span className="stop-label">
          <b>
            {node.numeral} · {node.name}
          </b>
          <span>
            {status} · {node.discipline}
          </span>
        </span>
      </button>
      {says && <p className="bubble here-says">{spoken(says)}</p>}
    </div>
  );
}

/** A card picked up off the beard: it turns over to show its trials. */
function Plate({ game, node, entering, onClose, onEnter }: { game: Game; node: RealmNode; entering: boolean; onClose: () => void; onEnter: (code: string) => void }) {
  const st = nodeState(game, node);
  const soon = node.id === 'market' ? COMING_SOON : [];
  const ref = useDialog<HTMLDivElement>(onClose);

  return (
    <div className={`plate-backdrop ${entering ? 'entering' : ''}`} ref={ref} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="plate-card" aria-hidden="true">
        <CircleCard node={node} state={st} />
      </div>
      <section className="plate" role="dialog" aria-modal="true" aria-labelledby="plate-title">
        <button className="plate-close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={22} />
        </button>
        <h2 id="plate-title">{node.name}</h2>
        <p className="plate-arcana">
          {node.numeral} · {node.card} · {node.discipline}
        </p>
        <p className="plate-teaser">{node.teaser}</p>

        {st === 'sealed' ? (
          <div className="plate-sealed">
            <Patch mood="sleep" size={130} />
            <div>
              <p>Patch is asleep on this one. Its trials arrive in a future season.</p>
              <a className="link-btn ink" href={REPO} target="_blank" rel="noreferrer">
                Help build it
              </a>
            </div>
          </div>
        ) : (
          <ul className="trial-list">
            {nodeTrials(node).map((t: TrialDef) => {
              const s = trialState(game, t);
              return (
                <li key={t.id} className="trial-row">
                  <div className="tr-text">
                    <b>{t.title}</b>
                    <span>
                      {t.label} · {t.skills.join(', ')} · {t.minutes} min
                    </span>
                  </div>
                  <span className={`tag ${s === 'cleared' ? 'moss' : s === 'new' ? 'outline' : 'gold'}`}>{TRIAL_LABEL[s]}</span>
                  <button className="btn red" onClick={() => onEnter(t.code)} aria-label={`${s === 'new' ? 'Step in' : 'Return'}: ${t.title}`}>
                    {s === 'new' ? 'Step in' : 'Return'}
                  </button>
                </li>
              );
            })}
            {soon.map((s) => (
              <li key={s.code} className="trial-row locked">
                <div className="tr-text">
                  <b>{s.title}</b>
                  <span>
                    {/^\d+$/.test(s.code) ? `TRIAL_${s.code.padStart(3, '0')}` : 'BOSS'} · {s.skills.join(', ')}
                  </span>
                </div>
                <span className="sealed-note">
                  <Icon name="lock" size={16} /> Sealed
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

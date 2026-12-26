import { useCallback, useEffect, useRef, useState } from 'react';
import type { Game } from '../game/game';
import { COMING_SOON, findTrial, type TrialDef } from '../trials';
import { Icon, Patch } from './art';
import { CandleWall, CircleCard } from './cards';
import { Embers } from './fx';
import { REALM, type RealmNode } from './realm';

type NodeState = 'cleared' | 'open' | 'sealed';

function trialStatus(game: Game, t: TrialDef): { key: string; label: string } {
  const p = game.state.progress[t.id];
  if (p?.cleared) return { key: 'cleared', label: 'Cleared' };
  if (p?.report) return { key: 'shipped', label: 'Shipped' };
  if (p) return { key: 'progress', label: 'In progress' };
  return { key: 'new', label: 'Unopened' };
}

function nodeState(game: Game, n: RealmNode): NodeState {
  if (!n.trials.length) return 'sealed';
  const all = n.trials.map((c) => findTrial(c)).filter(Boolean) as TrialDef[];
  return all.every((t) => game.state.progress[t.id]?.cleared) ? 'cleared' : 'open';
}

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** Depth between pairs of cards in the hall, in px. */
const STEP = 560;
const DEPTH = Math.ceil(REALM.length / 2) * STEP;

export function MapScreen({ game }: { game: Game }) {
  const flat = useMedia('(max-width: 760px), (prefers-reduced-motion: reduce)');
  const [sel, setSel] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const rank = game.rank();

  // Scrolling walks the camera down the hall.
  useEffect(() => {
    const el = scroller.current;
    if (flat || !el) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const max = el.scrollHeight - el.clientHeight || 1;
      world.current?.style.setProperty('--cam', String((el.scrollTop / max) * (DEPTH - STEP * 0.6)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    el.addEventListener('scroll', on, { passive: true });
    return () => {
      el.removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, [flat]);

  // Keyboard focus on a card walks you to it.
  const walkTo = useCallback(
    (i: number) => {
      const el = scroller.current;
      if (flat || !el) return;
      const max = el.scrollHeight - el.clientHeight;
      const z = Math.floor(i / 2) * STEP;
      el.scrollTo({ top: Math.max(0, Math.min(max, (z / (DEPTH - STEP * 0.6)) * max)), behavior: 'smooth' });
    },
    [flat],
  );

  const enter = (code: string) => {
    if (flat) return void game.execute(`start ${code}`);
    setEntering(true);
    window.setTimeout(() => void game.execute(`start ${code}`), 620);
  };

  const node = sel ? REALM.find((n) => n.id === sel) : undefined;

  return (
    <div className={`screen gallery-screen ${flat ? 'flat' : 'deep'}`}>
      <header className="hud gallery-hud">
        <button className="hud-btn" onClick={() => game.setScreen('title')}>
          <Icon name="back" size={15} /> DevTrials
        </button>
        <h1 className="hud-title">The Gallery</h1>
        <div className="hud-right">
          <CandleWall activity={game.state.activity} compact weeks={8} />
          <span className="rank-chip">{rank.title}</span>
        </div>
      </header>

      <div className="gallery-scroll" ref={scroller}>
        {flat ? (
          <div className="card-wall">
            {REALM.map((n) => (
              <Hung key={n.id} game={game} node={n} onOpen={() => setSel(n.id)} />
            ))}
          </div>
        ) : (
          <div className="hall-track" style={{ height: `calc(100% + ${DEPTH * 1.1}px)` }}>
            <div className="hall-view">
              <Embers density={36} />
              <div className="hall" ref={world}>
                <div className="hall-floor" />
                {REALM.map((n, i) => (
                  <div
                    key={n.id}
                    className={`hall-slot ${i % 2 ? 'right' : 'left'}`}
                    style={{ ['--z' as string]: Math.floor(i / 2) * STEP + 240 }}
                  >
                    <Hung game={game} node={n} onOpen={() => setSel(n.id)} onFocus={() => walkTo(i)} />
                  </div>
                ))}
                <div className="hall-end" style={{ ['--z' as string]: DEPTH + 200 }}>
                  <p>More Circles are being forged.</p>
                </div>
              </div>
              <p className="scroll-hint" aria-hidden="true">
                Scroll to walk the hall
              </p>
            </div>
          </div>
        )}
      </div>

      {node && <Plate game={game} node={node} entering={entering} onClose={() => setSel(null)} onEnter={enter} />}
    </div>
  );
}

function Hung({ game, node, onOpen, onFocus }: { game: Game; node: RealmNode; onOpen: () => void; onFocus?: () => void }) {
  const st = nodeState(game, node);
  return (
    <button className={`hung-card ${st}`} onClick={onOpen} onFocus={onFocus} aria-label={`${node.name}: ${node.discipline}${st === 'sealed' ? ', sealed' : st === 'cleared' ? ', cleared' : ''}`}>
      <CircleCard node={node} sealed={st === 'sealed'} />
      <span className="plaque">
        <span className="plaque-name">{node.name}</span>
        <span className="plaque-sub">{st === 'sealed' ? 'Sealed' : node.discipline}</span>
      </span>
      {st === 'cleared' && (
        <span className="cleared-seal" aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
      )}
      <span className="sconce" aria-hidden="true" />
    </button>
  );
}

/** A card taken down from the wall: it flips over to show its trials. */
function Plate({ game, node, entering, onClose, onEnter }: { game: Game; node: RealmNode; entering: boolean; onClose: () => void; onEnter: (code: string) => void }) {
  const st = nodeState(game, node);
  const trials = node.trials.map((c) => findTrial(c)).filter(Boolean) as TrialDef[];
  const soon = node.id === 'market' ? COMING_SOON : [];
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={`plate-backdrop ${entering ? 'entering' : ''}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="plate" role="dialog" aria-modal="true" aria-labelledby="plate-title">
        <div className="plate-card">
          <CircleCard node={node} sealed={st === 'sealed'} />
        </div>
        <div className="plate-body">
          <button ref={close} className="plate-close" onClick={onClose} aria-label="Back to the hall">
            <Icon name="close" size={18} />
          </button>
          <h2 id="plate-title">{node.name}</h2>
          <p className="plate-arcana">
            {node.numeral} · {node.card} · {node.discipline}
          </p>
          <p className="plate-teaser">{node.teaser}</p>

          {st === 'sealed' ? (
            <div className="plate-sealed">
              <Patch mood="sleep" size={64} />
              <p>This Circle is still being forged. Its trials arrive in a future season.</p>
              <a className="link-btn" href="https://github.com/NidhiIyer04/devtrials" target="_blank" rel="noreferrer">
                Help build it <Icon name="branch" size={14} />
              </a>
            </div>
          ) : (
            <ul className="trial-list">
              {trials.map((t) => {
                const s = trialStatus(game, t);
                return (
                  <li key={t.id}>
                    <button className={`trial-row ${s.key}`} onClick={() => onEnter(t.code)}>
                      <span className="tr-code">{t.label}</span>
                      <span className="tr-title">{t.title}</span>
                      <span className="tr-meta">
                        {t.skills.join(' · ')} · {t.minutes} min
                      </span>
                      <span className={`tr-status ${s.key}`}>{s.label}</span>
                      <span className="tr-go">
                        {s.key === 'new' ? 'Step in' : 'Return'} <Icon name="play" size={12} />
                      </span>
                    </button>
                  </li>
                );
              })}
              {soon.map((s) => (
                <li key={s.code}>
                  <div className="trial-row locked" aria-disabled="true">
                    <span className="tr-code">{/^\d+$/.test(s.code) ? `TRIAL_${s.code.padStart(3, '0')}` : 'BOSS'}</span>
                    <span className="tr-title">{s.title}</span>
                    <span className="tr-meta">{s.skills.join(' · ')}</span>
                    <span className="tr-status locked">
                      <Icon name="lock" size={12} /> Sealed
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

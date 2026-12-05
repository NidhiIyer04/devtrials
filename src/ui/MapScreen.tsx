import { useState } from 'react';
import type { Game } from '../game/game';
import { COMING_SOON, findTrial, type TrialDef } from '../trials';
import { Embers } from './fx';
import { PATHS, REALM, type RealmNode } from './realm';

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

export function MapScreen({ game }: { game: Game }) {
  const rank = game.rank();
  const firstOpen = REALM.find((n) => nodeState(game, n) === 'open') ?? REALM[0];
  const [sel, setSel] = useState<string>(firstOpen.id);
  const node = REALM.find((n) => n.id === sel) ?? REALM[0];
  const byId = Object.fromEntries(REALM.map((n) => [n.id, n]));
  const trials = node.trials.map((c) => findTrial(c)).filter(Boolean) as TrialDef[];
  const soon = node.id === 'market' ? COMING_SOON : [];
  const state = nodeState(game, node);

  return (
    <div className="screen map-screen">
      <Embers density={40} />
      <header className="hud">
        <button className="hud-btn" onClick={() => game.setScreen('title')} aria-label="Back to title">
          ‹ DevTrials
        </button>
        <div className="hud-title">The Realm</div>
        <div className="rank-chip">
          <span className="rank-gem" /> {rank.title}
          <span className="muted"> · {rank.detail}</span>
        </div>
      </header>

      <div className="map-layout">
        <div className="map-wrap">
          <svg className="realm" viewBox="0 0 600 990" role="img" aria-label="Map of the Realm">
            <defs>
              <radialGradient id="glow-open" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f0c46c" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#f0c46c" stopOpacity="0" />
              </radialGradient>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M30 0H0V30" fill="none" stroke="#ffffff" strokeOpacity="0.025" />
              </pattern>
            </defs>
            <rect width="600" height="990" fill="url(#grid)" />
            <circle cx="300" cy="520" r="400" fill="none" stroke="#d6a656" strokeOpacity="0.05" strokeDasharray="2 10" />
            <circle cx="300" cy="520" r="300" fill="none" stroke="#d6a656" strokeOpacity="0.05" strokeDasharray="2 10" />

            {PATHS.map(([a, b]) => {
              const A = byId[a];
              const B = byId[b];
              const lit = nodeState(game, A) !== 'sealed' && nodeState(game, B) !== 'sealed';
              const midY = (A.y + B.y) / 2;
              return (
                <path
                  key={a + b}
                  className={`trail ${lit ? 'lit' : ''}`}
                  d={`M${A.x} ${A.y} C ${A.x} ${midY}, ${B.x} ${midY}, ${B.x} ${B.y}`}
                />
              );
            })}

            {REALM.map((n) => {
              const st = nodeState(game, n);
              const r = n.id === 'grand' ? 38 : n.id === 'gate' ? 34 : 30;
              return (
                <g
                  key={n.id}
                  className={`node ${st} ${sel === n.id ? 'selected' : ''}`}
                  transform={`translate(${n.x} ${n.y})`}
                  onClick={() => setSel(n.id)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${n.name}, ${n.discipline}, ${st}`}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(n.id)}
                >
                  {st !== 'sealed' && <circle r={r * 2.2} fill="url(#glow-open)" className="halo" />}
                  <circle r={r + 6} className="ring" />
                  <polygon
                    className="stone"
                    points={Array.from({ length: 8 }, (_, i) => {
                      const a = (Math.PI / 4) * i + Math.PI / 8;
                      return `${Math.cos(a) * r},${Math.sin(a) * r}`;
                    }).join(' ')}
                  />
                  <text className="numeral" dy="0.36em">
                    {st === 'sealed' ? '⚿' : n.numeral}
                  </text>
                  <text className="label" y={r + 24}>
                    {n.name.replace(/^The /, '')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className={`district ${state}`}>
          <p className="kicker">
            {node.numeral === '0' ? 'The threshold' : node.numeral === '✦' ? 'The summit' : `Circle ${node.numeral}`} · {node.discipline}
          </p>
          <h2>{node.name}</h2>
          <p className="teaser">{node.teaser}</p>

          {state === 'sealed' ? (
            <div className="sealed-card">
              <div className="seal-icon">⚿</div>
              <p>This Circle is still being forged.</p>
              <p className="muted small">Its trials arrive in a future season. Want to help build them? DevTrials is open source.</p>
            </div>
          ) : (
            <div className="cases">
              {trials.map((t) => {
                const s = trialStatus(game, t);
                return (
                  <button key={t.id} className={`case-card ${s.key}`} onClick={() => void game.execute(`start ${t.code}`)}>
                    <div className="case-top">
                      <span className="case-code">{t.label}</span>
                      <span className={`seal ${s.key}`}>{s.label}</span>
                    </div>
                    <div className="case-title">{t.title}</div>
                    <div className="case-meta">
                      <span>{t.skills.join(' · ')}</span>
                      <span>⧗ {t.minutes} min</span>
                    </div>
                    <span className="case-go">{s.key === 'new' ? 'Enter' : 'Return'} →</span>
                  </button>
                );
              })}
              {soon.map((s) => (
                <div key={s.code} className="case-card locked" aria-disabled="true">
                  <div className="case-top">
                    <span className="case-code">{/^\d+$/.test(s.code) ? `TRIAL_${s.code.padStart(3, '0')}` : 'BOSS'}</span>
                    <span className="seal locked">Sealed</span>
                  </div>
                  <div className="case-title">{s.title}</div>
                  <div className="case-meta">
                    <span>{s.skills.join(' · ')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import type { Game } from '../game/game';
import { Patch, ProofScene, Sage } from './art';
import { reducedMotion, spoken } from './fx';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/**
 * The signature moment: a test just proved a hidden bug. The night turns to moonlight,
 * and a face-down card turns over to name the test that proved it.
 */
export function ProofMoment({ game }: { game: Game }) {
  const r = game.reveal;
  useEffect(() => {
    if (!r) return;
    const id = window.setTimeout(() => game.dismissReveal(), reducedMotion() ? 3600 : 4600);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && game.dismissReveal();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [r, game]);
  if (!r) return null;
  return (
    <div className="proof" key={r.at} role="status" aria-live="assertive" onClick={() => game.dismissReveal()}>
      <ProofScene />
      <Sage mood="proud" beard className="proof-phone-sage" />
      <div className="proof-card">
        <div className="proof-face proof-back" aria-hidden="true">
          <Patch mood="sleep" size={150} />
        </div>
        <div className="proof-face proof-front">
          <div className="pf-inner">
            <span className="pf-num">{ROMAN[r.number] ?? r.number}</span>
            <Patch mood="found" size={260} />
            <span className="pf-title">Bug proven</span>
            <span className="pf-witness">
              Witness
              <b>“{r.witness}”</b>
            </span>
            <span className="pf-note">Fails on the broken code, passes on the fix</span>
          </div>
        </div>
      </div>
      <p className="bubble proof-says">{spoken(game.sageSays)}</p>
    </div>
  );
}

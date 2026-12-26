import { useEffect } from 'react';
import type { Game } from '../game/game';
import { Patch, Sage } from './art';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/**
 * The signature moment: a test just proved a hidden bug.
 * Sage casts, a face-down card turns over in gold and names the witness test.
 */
export function ProofMoment({ game }: { game: Game }) {
  const r = game.reveal;
  useEffect(() => {
    if (!r) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => game.dismissReveal(), reduce ? 2600 : 3600);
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
      <div className="proof-light" aria-hidden="true" />
      <div className="proof-sage" aria-hidden="true">
        <Sage pose="cast" size={150} />
      </div>
      <div className="proof-card">
        <div className="proof-face proof-back" aria-hidden="true" />
        <div className="proof-face proof-front">
          <span className="pf-num">{ROMAN[r.number] ?? r.number}</span>
          <Patch mood="found" size={74} />
          <span className="pf-title">Bug proven</span>
          <span className="pf-witness">
            Witness
            <q>{r.witness}</q>
          </span>
          <span className="pf-note">fails on the broken code, passes on the fix</span>
        </div>
      </div>
    </div>
  );
}

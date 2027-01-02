/** DevTrials' drawn world as React components. The drawings themselves are in drawings.ts. */
import { memo, useId, useMemo } from 'react';
import type { Mood } from '../game/sage';
import { useMedia } from './fx';
import { beardMapSvg, beardTopSvg, gateSvg, patchSvg, pine, proofSceneSvg, sageSvg, seventyHeroSvg, valleyPhoneSvg, valleySvg, badgeSvg } from './drawings';

const useSvgId = () => `a${useId().replace(/[^\w]/g, '')}`;
const html = (markup: string) => ({ __html: markup });

/** Sage's head, with or without the long beard below it. Never he or she. */
export const Sage = memo(function Sage({ mood = 'calm', beard = false, className = '', viewBox = '-330 -480 660 660' }: { mood?: Mood; beard?: boolean; className?: string; viewBox?: string }) {
  const id = useSvgId();
  const markup = useMemo(() => sageSvg(id, mood, beard), [id, mood, beard]);
  return <svg className={`sage-art mood-${mood} ${className}`} viewBox={viewBox} aria-hidden="true" dangerouslySetInnerHTML={html(markup)} />;
});

/** Patch: Sage's moth familiar, a nod to the first computer bug on record (1947). */
export const Patch = memo(function Patch({ size = 56, className = '', mood = 'flutter' }: { size?: number; className?: string; mood?: 'flutter' | 'found' | 'sleep' }) {
  return <svg className={`patch-art mood-${mood} ${className}`} width={size} height={size * 0.55} viewBox="-310 -170 620 340" aria-hidden="true" dangerouslySetInnerHTML={html(patchSvg)} />;
});

interface ValleyProps {
  mood?: Mood;
  hot?: boolean;
  /** Extra SVG drawn on the beard. */
  cards?: string;
  walkerX?: number;
  walkerY?: number;
  className?: string;
}

/** The home valley. Wide windows show all of it with more forest on the left; tall ones crop the left side. */
export const Valley = memo(function Valley({ mood = 'calm', hot = false, cards, walkerX, walkerY, className = '' }: ValleyProps) {
  const id = useSvgId();
  const wide = useMedia('(min-aspect-ratio: 8/5)');
  const markup = useMemo(
    () => valleySvg(id, { mood, hot, cards, walker: walkerX === undefined || walkerY === undefined ? undefined : [walkerX, walkerY] }),
    [id, mood, hot, cards, walkerX, walkerY],
  );
  return <svg className={`valley mood-${mood} ${className}`} viewBox="0 0 1440 900" preserveAspectRatio={wide ? 'xMaxYMax meet' : 'xMaxYMax slice'} aria-hidden="true" dangerouslySetInnerHTML={html(markup)} />;
});

/** A whole scene drawn by one function in drawings.ts. */
function scene(name: string, viewBox: string, fit: string, draw: (id: string, mood: Mood, extra: string) => string) {
  return memo(function Scene({ mood = 'calm', extra = '', className = '' }: { mood?: Mood; extra?: string; className?: string }) {
    const id = useSvgId();
    const markup = useMemo(() => draw(id, mood, extra), [id, mood, extra]);
    return <svg className={`${name} mood-${mood} ${className}`} viewBox={viewBox} preserveAspectRatio={fit} aria-hidden="true" dangerouslySetInnerHTML={html(markup)} />;
  });
}

export const ValleyPhone = scene('valley-phone', '0 0 390 560', 'xMidYMax meet', valleyPhoneSvg);
export const BeardMap = scene('beard-map', '0 0 1440 2860', 'xMidYMin meet', beardMapSvg);
export const BeardTop = scene('beard-top', '0 0 404 404', 'xMaxYMin meet', beardTopSvg);
export const SeventyHero = scene('seventy-hero-art', '0 0 1440 520', 'xMaxYMax meet', seventyHeroSvg);
export const ProofScene = scene('proof-scene', '0 0 1440 900', 'xMidYMid slice', proofSceneSvg);
export const GateArt = scene('gate-art', '0 0 400 836', 'xMidYMid slice', gateSvg);

/** Sage standing in the pines on a moon: the side panel of reports, loops and the crash screen. */
export const SageScene = memo(function SageScene({ mood, hot = false, className = '' }: { mood: Mood; hot?: boolean; className?: string }) {
  const id = useSvgId();
  const markup = useMemo(() => {
    const [sky, moon, near] = hot ? ['#8d2413', '#ffb52e', '#4a0f0b'] : ['#3b9a84', '#fbe9a6', '#14524b'];
    return `<rect x="-600" y="-600" width="1760" height="1500" fill="${sky}"/><circle cx="280" cy="470" r="270" fill="${moon}"/>${[-400, -310, -220, -120, -40, 40, 110, 470, 540, 610, 690, 780, 880, 970]
      .map((x, i) => pine(x, 900, 260 + (i % 2) * 80, near))
      .join('')}<g transform="translate(280 ${hot ? 590 : 560}) scale(${hot ? 0.72 : 0.8})">${sageSvg(id, mood)}</g>`;
  }, [id, mood, hot]);
  return <svg className={`sage-scene mood-${mood} ${className}`} viewBox="0 0 560 900" preserveAspectRatio="xMidYMax meet" aria-hidden="true" dangerouslySetInnerHTML={html(markup)} />;
});

/** A badge, drawn as a small tarot card. */
export const BadgeArt = memo(function BadgeArt({ badge }: { badge: string }) {
  const id = useSvgId();
  const markup = useMemo(() => badgeSvg(id, badge), [id, badge]);
  return <svg className="badge-art" viewBox="0 0 200 300" aria-hidden="true" dangerouslySetInnerHTML={html(markup)} />;
});

/** A lantern: one is lit for every day you practise. */
export function Lantern({ lit = true, size = 30, className = '' }: { lit?: boolean; size?: number; className?: string }) {
  return (
    <svg className={`lantern ${lit ? 'lit' : 'unlit'} ${className}`} width={size} height={size * 1.3} viewBox="0 0 40 52" aria-hidden="true">
      <path d="M14 8C14 0 26 0 26 8" fill="none" stroke="var(--cream)" strokeWidth="3" />
      <path d="M8 14L14 7H26L32 14Z" fill="var(--red)" />
      <rect x="9" y="14" width="22" height="28" fill={lit ? 'var(--moon)' : 'var(--p4)'} />
      {lit && <path className="flame" d="M20 18C28 28 26 38 20 39C14 38 12 28 20 18Z" fill="var(--red)" />}
      <path d="M9 14V42M31 14V42" stroke="var(--cream)" strokeWidth="3" />
      <rect x="6" y="41" width="28" height="7" rx="2" fill="var(--red)" />
    </svg>
  );
}

/** Face-down card: Patch asleep on the back. */
export function CardBack() {
  return (
    <svg className="card-back" viewBox="0 0 200 338" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="338" fill="#0c3b37" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M100 ${20 + i * 16}L${180 - i * 12} 169L100 ${318 - i * 16}L${20 + i * 12} 169Z`} fill={i % 2 ? '#0c3b37' : '#14524b'} />
      ))}
      <g transform="translate(100 168) scale(.24)" dangerouslySetInnerHTML={html(patchSvg)} />
    </svg>
  );
}

// ───────────── icons: one stroke weight, drawn for DevTrials ─────────────

type IconName = 'star' | 'play' | 'flag' | 'plus' | 'back' | 'lock' | 'branch' | 'check' | 'warn' | 'close' | 'glass';

const PATHS: Record<IconName, string> = {
  star: 'M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.9l-5.3 3 1.2-6L3.4 9.8l6-.7z',
  play: 'M8 5.5v13l11-6.5z',
  flag: 'M6 21V4h11l-2.5 4L17 12H6',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z',
  branch: 'M7 4v16M7 9c6 0 10 1 10 7M17 16a2 2 0 1 0 0.1 0M7 4a2 2 0 1 0 0.1 0',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  close: 'M6 6l12 12M18 6L6 18',
  glass: 'M6 3h12M6 21h12M7 3c0 5 3 7 5 9c-2 2-5 4-5 9M17 3c0 5-3 7-5 9c2 2 5 4 5 9',
};

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

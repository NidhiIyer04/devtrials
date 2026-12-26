/**
 * DevTrials' drawn world: Sage, Patch, candles, card frames and icons.
 * Ink-and-gouache placeholders drawn in SVG, following docs/art/style-guide.md.
 * When illustrated art lands in public/art/, list it in CUSTOM_ART and it replaces the drawing.
 */
import { useId, type ReactNode } from 'react';

/** File names (without extension) present in public/art/ as .png, e.g. 'sage-idle'. */
export const CUSTOM_ART: string[] = [];

const BASE = import.meta.env?.BASE_URL ?? "/";
const INK = '#1a1622';

export type SagePose = 'idle' | 'cast' | 'facepalm' | 'cheer';

/** Sage: a small wandering wizard whose beard hides their whole face. Never he or she. */
export function Sage({ pose = 'idle', size = 160, className = '' }: { pose?: SagePose; size?: number; className?: string }) {
  if (CUSTOM_ART.includes(`sage-${pose}`)) {
    return <img className={`sage-art ${className}`} src={`${BASE}art/sage-${pose}.png`} width={size} height={size} alt="" />;
  }
  const armUp = pose === 'cast' || pose === 'cheer';
  return (
    <svg className={`sage-art pose-${pose} ${className}`} width={size} height={size * 1.1} viewBox="0 0 200 220" aria-hidden="true">
      <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        {/* staff */}
        <path
          className="staff"
          d={pose === 'cheer' ? 'M150 40 C 156 80, 150 130, 158 212' : 'M38 14 C 44 60, 36 120, 48 212'}
          fill="none"
          stroke="#6b4a2f"
          strokeWidth="7"
        />
        <path d={pose === 'cheer' ? 'M150 40 C 156 80, 150 130, 158 212' : 'M38 14 C 44 60, 36 120, 48 212'} fill="none" />
        <path d={pose === 'cheer' ? 'M144 34 l10 -12 l6 14 z' : 'M32 10 l8 -10 l6 12 z'} fill="#8a6a45" />
        {/* boots */}
        <path d="M78 204 q-14 2 -16 12 h30 q0 -10 -6 -12 z" fill="#5a3a22" />
        <path d="M118 204 q-4 2 -4 12 h30 q-2 -10 -16 -12 z" fill="#5a3a22" />
        {/* coat */}
        <path d="M64 132 Q 56 176 66 208 H 146 Q 154 172 140 132 Z" fill="#2f5d74" />
        <path d="M100 150 V 206" fill="none" strokeWidth="1.6" />
        {/* satchel */}
        <path d="M128 150 q22 0 24 22 q0 18 -18 20 q-18 0 -20 -18 z" fill="#8a5a34" />
        <path d="M134 150 l6 -12 l8 3 l-4 10" fill="#efe6d2" />
        <rect x="142" y="160" width="8" height="12" rx="2" fill="#2f7a5b" />
        {/* arms */}
        {armUp ? (
          <path d="M70 140 Q 50 120 56 94" fill="none" stroke="#2f5d74" strokeWidth="14" />
        ) : (
          <path d="M70 142 Q 54 160 48 176" fill="none" stroke="#2f5d74" strokeWidth="14" />
        )}
        {armUp ? <circle cx="56" cy="90" r="8" fill="#e8c9a0" /> : <circle cx="48" cy="178" r="8" fill="#e8c9a0" />}
        {/* beard: a cloud that hides the face completely */}
        <path
          d="M70 96 C 58 110, 60 132, 70 144 C 66 160, 80 176, 96 172 C 104 186, 124 182, 128 168 C 146 166, 150 146, 140 134 C 150 118, 144 98, 132 94 Z"
          fill="#efe6d2"
        />
        <path d="M86 132 q8 10 0 22 M104 136 q8 12 2 26 M120 130 q6 10 0 20" fill="none" strokeWidth="1.6" opacity="0.55" />
        {/* hat */}
        <path
          d={
            pose === 'cheer'
              ? 'M64 70 Q 82 36 104 22 Q 120 10 146 4 Q 126 22 128 40 Q 132 58 146 72 Z'
              : 'M56 100 Q 76 58 98 40 Q 118 22 150 18 Q 128 36 128 58 Q 128 80 146 100 Z'
          }
          fill="#3f5f9e"
        />
        <ellipse cx={pose === 'cheer' ? 104 : 100} cy={pose === 'cheer' ? 72 : 100} rx="56" ry="10" fill="#355088" />
        <path d={pose === 'cheer' ? 'M72 62 Q 104 70 138 62' : 'M66 90 Q 100 98 136 90'} fill="none" stroke="#3b1f4f" strokeWidth="7" />
        <path
          d={pose === 'cheer' ? 'M120 60 C 136 40, 160 34, 176 38 C 160 46, 142 52, 124 64 Z' : 'M116 88 C 132 66, 156 58, 174 62 C 158 70, 140 78, 120 92 Z'}
          fill="#b5562f"
        />
        {/* eyebrows peeking under the brim */}
        <path d="M80 104 q8 -6 16 0 M106 104 q8 -6 16 0" fill="#efe6d2" strokeWidth="2" />
        {/* facepalm: drawn last, so the arm crosses in front of the beard */}
        {pose === 'facepalm' && (
          <>
            <path d="M138 158 Q 164 134 118 114" fill="none" strokeWidth="19" />
            <path d="M138 158 Q 164 134 118 114" fill="none" stroke="#2f5d74" strokeWidth="14" />
            <path d="M92 104 q8 -9 20 -5 q12 4 10 14 q-3 9 -15 7 q-14 -2 -15 -16 z" fill="#e8c9a0" />
            <path d="M94 108 l11 2 M96 113 l10 1" fill="none" strokeWidth="1.6" />
          </>
        )}
      </g>
      {(pose === 'cast' || pose === 'cheer') && (
        <g className="spark" fill="none" stroke="#d9a441" strokeWidth="3" strokeLinecap="round">
          <path d="M44 74 q-8 -6 -2 -14 q6 -6 -2 -12" />
          <path d="M66 70 q8 -6 2 -14 q-6 -6 2 -12" />
          <circle cx="55" cy="40" r="3" fill="#d9a441" />
        </g>
      )}
    </svg>
  );
}

/** Patch: Sage's moth familiar, a nod to the first computer bug on record (1947). */
export function Patch({ size = 56, className = '', mood = 'flutter' }: { size?: number; className?: string; mood?: 'flutter' | 'found' | 'sleep' }) {
  if (CUSTOM_ART.includes(`patch-${mood}`)) {
    return <img className={`patch-art ${className}`} src={`${BASE}art/patch-${mood}.png`} width={size} height={size} alt="" />;
  }
  const open = mood !== 'sleep';
  return (
    <svg className={`patch-art mood-${mood} ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        <g className="wing wing-l">
          <path d={open ? 'M48 48 C 30 20, 6 22, 8 42 C 10 56, 30 60, 46 54 Z' : 'M48 50 C 40 34, 30 36, 32 50 C 34 60, 42 60, 47 56 Z'} fill="#efe6d2" />
          <path d={open ? 'M48 54 C 32 58, 18 70, 24 80 C 32 88, 44 74, 48 60 Z' : 'M48 56 C 42 62, 38 70, 42 74 C 46 76, 48 68, 48 60 Z'} fill="#e4d8bd" />
          {open && <path d="M44 50 L 22 34 M36 44 L 18 46 M30 40 L 28 30" fill="none" stroke="#d9a441" strokeWidth="1.4" />}
        </g>
        <g className="wing wing-r">
          <path d={open ? 'M52 48 C 70 20, 94 22, 92 42 C 90 56, 70 60, 54 54 Z' : 'M52 50 C 60 34, 70 36, 68 50 C 66 60, 58 60, 53 56 Z'} fill="#efe6d2" />
          <path d={open ? 'M52 54 C 68 58, 82 70, 76 80 C 68 88, 56 74, 52 60 Z' : 'M52 56 C 58 62, 62 70, 58 74 C 54 76, 52 68, 52 60 Z'} fill="#e4d8bd" />
          {open && <path d="M56 50 L 78 34 M64 44 L 82 46 M70 40 L 72 30" fill="none" stroke="#d9a441" strokeWidth="1.4" />}
        </g>
        <ellipse cx="50" cy="56" rx="8" ry="16" fill="#d8ccb2" />
        <path d="M44 44 Q 38 30 30 26 M56 44 Q 62 30 70 26" fill="none" strokeWidth="1.8" />
        <circle className="antenna" cx="30" cy="26" r="2.8" fill="#d9a441" stroke="none" />
        <circle className="antenna" cx="70" cy="26" r="2.8" fill="#d9a441" stroke="none" />
        <circle cx="45.5" cy="46" r={mood === 'sleep' ? 0.1 : 3.2} fill={INK} />
        <circle cx="54.5" cy="46" r={mood === 'sleep' ? 0.1 : 3.2} fill={INK} />
        {mood === 'sleep' && <path d="M42 46 q3.5 2 7 0 M51 46 q3.5 2 7 0" fill="none" strokeWidth="1.6" />}
      </g>
    </svg>
  );
}

/** A candle; lit or not. The streak heatmap and the trial timer are made of these. */
export function Candle({ lit = true, height = 1, size = 18, className = '' }: { lit?: boolean; height?: number; size?: number; className?: string }) {
  const wax = 8 + 22 * Math.max(0, Math.min(1, height));
  const top = 44 - wax;
  return (
    <svg className={`candle ${lit ? 'lit' : 'unlit'} ${className}`} width={size} height={size * 2} viewBox="0 0 24 48" aria-hidden="true">
      <rect x="7" y={top} width="10" height={wax} rx="2" fill={lit ? '#efe6d2' : '#3a3d5e'} stroke={INK} strokeWidth="1.2" />
      <path d={`M12 ${top} v -4`} stroke={lit ? '#2b2433' : '#5a5d80'} strokeWidth="1.4" />
      {lit && (
        <g className="flame">
          <ellipse cx="12" cy={top - 9} rx="6" ry="8" fill="#d9a441" opacity="0.25" />
          <path d={`M12 ${top - 15} C 16 ${top - 9}, 15 ${top - 4}, 12 ${top - 3} C 9 ${top - 4}, 8 ${top - 9}, 12 ${top - 15} Z`} fill="#f2c25a" />
          <path d={`M12 ${top - 10} C 13.6 ${top - 7}, 13 ${top - 5}, 12 ${top - 4.5} C 11 ${top - 5}, 10.4 ${top - 7}, 12 ${top - 10} Z`} fill="#fff4d2" />
        </g>
      )}
      <rect x="4" y="44" width="16" height="3" rx="1.5" fill="#6b4a2f" />
    </svg>
  );
}

/** The art-nouveau gold border drawn around every card. */
export function CardFrame({ children, numeral, title, back = false, tone = 'gold' }: { children?: ReactNode; numeral?: string; title?: string; back?: boolean; tone?: 'gold' | 'dim' }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className={`tarot ${back ? 'back' : 'front'} tone-${tone}`}>
      <div className="tarot-art">{children}</div>
      <svg className="tarot-frame" viewBox="0 0 240 405" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2d48a" />
            <stop offset="0.5" stopColor="#c9952e" />
            <stop offset="1" stopColor="#8a6420" />
          </linearGradient>
        </defs>
        <rect x="5" y="5" width="230" height="395" rx="10" fill="none" stroke={`url(#g${id})`} strokeWidth="5" />
        <rect x="14" y="14" width="212" height="377" rx="5" fill="none" stroke={`url(#g${id})`} strokeWidth="1.2" />
        {[
          [14, 14, 1, 1],
          [226, 14, -1, 1],
          [14, 391, 1, -1],
          [226, 391, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path
            key={i}
            transform={`translate(${x} ${y}) scale(${sx} ${sy})`}
            d="M0 26 C 4 12, 12 4, 26 0 M6 22 C 10 14, 14 10, 22 6 M0 0 m 10 10 a 3 3 0 1 0 0.1 0"
            fill="none"
            stroke={`url(#g${id})`}
            strokeWidth="1.6"
          />
        ))}
      </svg>
      {numeral !== undefined && !back && <span className="tarot-numeral">{numeral}</span>}
      {title && !back && <span className="tarot-title">{title}</span>}
    </div>
  );
}

/** The ornamental card back: sealed Circles hang face down. */
export function CardBack() {
  return (
    <svg className="card-back-art" viewBox="0 0 240 405" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="240" height="405" fill="#1b1640" />
      <g fill="none" stroke="#d9a441" strokeOpacity="0.55" strokeWidth="1.2">
        <circle cx="120" cy="202" r="70" />
        <circle cx="120" cy="202" r="52" strokeDasharray="2 6" />
        <path d="M120 120 L 162 202 L 120 284 L 78 202 Z" />
        <path d="M120 150 C 140 170, 140 234, 120 254 C 100 234, 100 170, 120 150 Z" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="120" y1="122" x2="120" y2="112" transform={`rotate(${i * 30} 120 202)`} />
        ))}
      </g>
      <g fill="#d9a441" fillOpacity="0.5">
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={(i * 53) % 230 + 5} cy={(i * 97) % 395 + 5} r={i % 3 === 0 ? 1.6 : 0.9} />
        ))}
      </g>
      <g transform="translate(120 202) scale(0.32) translate(-50 -50)">
        <Patch size={100} mood="sleep" />
      </g>
    </svg>
  );
}

// ───────────── icons: one stroke weight, drawn for DevTrials ─────────────

type IconName = 'play' | 'flag' | 'plus' | 'back' | 'lock' | 'scroll' | 'replay' | 'eye' | 'diff' | 'branch' | 'search' | 'check' | 'warn' | 'close' | 'hint' | 'star';

const PATHS: Record<IconName, string> = {
  play: 'M8 5.5v13l11-6.5z',
  flag: 'M6 21V4m0 1h10l-2 4 2 4H6',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13zM12 15v2',
  scroll: 'M7 4h11a2 2 0 0 1 0 4H8m-1-4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10V8M9 12h6M9 16h4',
  replay: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  diff: 'M8 4v10m-3-3h6M16 10v10m-3-3h6',
  branch: 'M7 4v16M7 9c6 0 10 1 10 7M17 16a2 2 0 1 0 0.1 0M7 4a2 2 0 1 0 0.1 0',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  close: 'M6 6l12 12M18 6L6 18',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
};

export function Icon({ name, size = 16, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} fill={name === 'play' ? 'currentColor' : 'none'} />
    </svg>
  );
}

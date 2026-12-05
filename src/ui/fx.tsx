import { useEffect, useRef, useState } from 'react';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Drifting embers behind the title and map screens. Lightweight canvas, pauses when hidden. */
export function Embers({ density = 70 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    type P = { x: number; y: number; r: number; vy: number; vx: number; life: number; max: number; hue: number };
    const spawn = (anywhere: boolean): P => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.6 + 0.4,
      vy: -(Math.random() * 0.35 + 0.12),
      vx: (Math.random() - 0.5) * 0.15,
      life: 0,
      max: 500 + Math.random() * 700,
      hue: Math.random() < 0.8 ? 38 : 16,
    });
    const ps: P[] = Array.from({ length: density }, () => spawn(true));
    let raf = 0;
    let t = 0;
    const frame = () => {
      t++;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.life++;
        p.y += p.vy;
        p.x += p.vx + Math.sin((t + i * 37) / 90) * 0.12;
        const fade = Math.min(1, p.life / 80) * Math.max(0, 1 - p.life / p.max);
        if (p.life > p.max || p.y < -10) {
          ps[i] = spawn(false);
          continue;
        }
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 80%, 62%, ${0.55 * fade})`;
        ctx.shadowColor = `hsla(${p.hue}, 90%, 60%, ${0.8 * fade})`;
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [density]);

  return <canvas ref={ref} className="embers" aria-hidden="true" />;
}

/** Sage has no face or body: a living sigil that pulses when Sage speaks. */
export function SageSigil({ beat = 0, size = 72 }: { beat?: number; size?: number }) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    if (!beat) return;
    setSpeaking(true);
    const id = setTimeout(() => setSpeaking(false), 1800);
    return () => clearTimeout(id);
  }, [beat]);

  const ticks = Array.from({ length: 24 }, (_, i) => i);
  return (
    <svg className={`sigil ${speaking ? 'speaking' : ''}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="sigil-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4f1ff" />
          <stop offset="35%" stopColor="#a9b6f2" />
          <stop offset="100%" stopColor="#a9b6f2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="ring-outer">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="2 5" />
        {ticks.map((i) => (
          <line key={i} x1="50" y1="3" x2="50" y2={i % 6 === 0 ? 10 : 7} stroke="currentColor" strokeOpacity={i % 6 === 0 ? 0.8 : 0.35} transform={`rotate(${i * 15} 50 50)`} />
        ))}
      </g>
      <g className="ring-inner">
        <circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" strokeOpacity="0.5" />
        <polygon points="50,20 76,65 24,65" fill="none" stroke="currentColor" strokeOpacity="0.45" />
        <polygon points="50,80 24,35 76,35" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      </g>
      <circle className="core" cx="50" cy="50" r="16" fill="url(#sigil-core)" />
      <circle cx="50" cy="50" r="4" fill="#fff" />
    </svg>
  );
}

/** Reveals text character by character. Click to skip. */
export function Typewriter({ text, speed = 18, className }: { text: string; speed?: number; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reducedMotion()) {
      setN(text.length);
      return;
    }
    setN(0);
    const id = setInterval(() => {
      setN((x) => {
        if (x >= text.length) {
          clearInterval(id);
          return x;
        }
        return x + 1;
      });
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return (
    <span className={className} onClick={() => setN(text.length)}>
      {text.slice(0, n)}
      {n < text.length && <span className="caret">▍</span>}
    </span>
  );
}

/** Counts up to a number. */
export function CountUp({ to, duration = 1200 }: { to: number; duration?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reducedMotion()) {
      setV(to);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <>{v}</>;
}

import { useEffect, useRef } from 'react';

/**
 * The hero wordmark: "nfa" drawn out of hundreds of NFA source characters.
 * Each glyph is a particle springing toward a point sampled from the letterforms.
 * The cursor pushes glyphs away and magnifies them; a click scatters them and
 * they reassemble, scanning in left to right like a lexer reading a line.
 */

const PALETTE = {
  kw: '#ff7aa8',
  id: '#7cc6ff',
  num: '#ffc861',
  str: '#a6e88e',
  op: '#b8a4ff',
  punc: '#9296b4',
} as const;
type Kind = keyof typeof PALETTE;
const KINDS = Object.keys(PALETTE) as Kind[];

const POOLS: Record<Kind, string> = {
  kw: 'letfnifelsewhile',
  id: 'abcdefghijklmnopqrstuvwxyz_',
  num: '0123456789',
  str: '"',
  op: '+-*/%=<>!&|',
  punc: '(){}[],',
};
const WEIGHTS: [Kind, number][] = [
  ['id', 0.3],
  ['kw', 0.2],
  ['num', 0.2],
  ['op', 0.16],
  ['punc', 0.1],
  ['str', 0.04],
];

function pickKind(): Kind {
  let r = Math.random();
  for (const [k, w] of WEIGHTS) {
    if ((r -= w) <= 0) return k;
  }
  return 'id';
}
function pickChar(k: Kind) {
  const pool = POOLS[k];
  return pool[(Math.random() * pool.length) | 0];
}

type P = {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  k: Kind;
  ch: string;
  delay: number;
  alpha: number;
};

type Props = { text?: string; className?: string; reduceMotion?: boolean };

export function GlyphWordmark({ text = 'nfa', className, reduceMotion = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let particles: P[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;
    let glyphSize = 10;
    let raf = 0;
    let running = true;
    let visible = true;
    let startTime = performance.now();
    const mouse = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw the text offscreen at the largest size that fits, then sample it.
      const off = document.createElement('canvas');
      off.width = Math.round(W);
      off.height = Math.round(H);
      const o = off.getContext('2d')!;
      const setFont = (s: number) => {
        o.font = `800 ${s}px "Martian Mono", ui-monospace, monospace`;
        if ('fontStretch' in o) (o as unknown as { fontStretch: string }).fontStretch = 'expanded';
      };
      // Fit the real ink bounds of the glyphs (not the em box) inside the canvas.
      setFont(100);
      const m = o.measureText(text);
      const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || m.width;
      const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 100;
      const size = 100 * Math.min((W * 0.94) / inkW, (H * 0.9) / inkH);
      setFont(size);
      const k = size / 100;
      o.fillStyle = '#fff';
      o.textAlign = 'left';
      o.textBaseline = 'alphabetic';
      const left = (W - inkW * k) / 2 + m.actualBoundingBoxLeft * k;
      const baseline = (H - inkH * k) / 2 + m.actualBoundingBoxAscent * k;
      o.fillText(text, left, baseline);

      const step = Math.max(5, Math.round(Math.sqrt((W * H) / 2600)));
      glyphSize = step * 1.35;
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const next: P[] = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 128) {
            const k = pickKind();
            next.push({
              tx: x,
              ty: y,
              x: Math.random() * W,
              y: H + Math.random() * H * 0.6,
              vx: 0,
              vy: 0,
              k,
              ch: pickChar(k),
              delay: (x / W) * 1100 + Math.random() * 350,
              alpha: 0,
            });
          }
        }
      }
      particles = next;
      startTime = performance.now();

      if (reduceMotion) {
        for (const p of particles) {
          p.x = p.tx;
          p.y = p.ty;
          p.alpha = 1;
        }
        draw(0);
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const R = Math.max(90, W * 0.08);

      const baseFont = `600 ${glyphSize}px "Martian Mono", ui-monospace, monospace`;
      for (const kind of KINDS) {
        ctx.fillStyle = PALETTE[kind];
        ctx.font = baseFont;
        for (const p of particles) {
          if (p.k !== kind || p.alpha <= 0.01) continue;
          let scale = 1;
          let a = p.alpha * 0.92;
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < R * 1.4) {
              const f = 1 - d / (R * 1.4);
              scale = 1 + f * 0.9;
              a = Math.min(1, a + f * 0.3);
            }
          }
          ctx.globalAlpha = a;
          const y = p.y + Math.sin(time * 0.0012 + p.tx * 0.02) * 1.2;
          if (scale !== 1) {
            ctx.font = `600 ${(glyphSize * scale).toFixed(1)}px "Martian Mono", ui-monospace, monospace`;
            ctx.fillText(p.ch, p.x, y);
            ctx.font = baseFont;
          } else {
            ctx.fillText(p.ch, p.x, y);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    let last = performance.now();
    const step = (elapsed: number) => {
      const R = Math.max(90, W * 0.08);
      for (const p of particles) {
        if (elapsed < p.delay) continue;
        p.alpha = Math.min(1, p.alpha + 0.035);
        let ax = (p.tx - p.x) * 0.05;
        let ay = (p.ty - p.y) * 0.05;
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / R) ** 2 * 7;
            ax += (dx / d) * f;
            ay += (dy / d) * f;
          }
        }
        p.vx = (p.vx + ax) * 0.84;
        p.vy = (p.vy + ay) * 0.84;
        p.x += p.vx;
        p.y += p.vy;
        // A slow shimmer: glyphs occasionally re-roll, like a stream of source scrolling by.
        if (Math.random() < 0.0025) p.ch = pickChar(p.k);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = now - last;
      last = now;
      if (!visible) return;
      // Fixed 60 Hz physics steps, so a slow or throttled frame doesn't change the motion.
      const steps = Math.min(8, Math.max(1, Math.round(dt / 16.7)));
      for (let i = 0; i < steps; i++) step(now - startTime - (steps - 1 - i) * 16.7);
      draw(now);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.x >= -40 && mouse.y >= -40 && mouse.x <= W + 40 && mouse.y <= H + 40;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onClick = () => {
      if (reduceMotion) return;
      for (const p of particles) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 18 + Math.random() * 30;
        p.vx += Math.cos(angle) * speed;
        p.vy += Math.sin(angle) * speed;
        p.k = pickKind();
        p.ch = pickChar(p.k);
      }
    };

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 120);
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });

    document.fonts.load('800 100px "Martian Mono"').finally(() => {
      if (!running) return;
      build();
      ro.observe(canvas);
      io.observe(canvas);
      if (!reduceMotion) raf = requestAnimationFrame(tick);
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, [text, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label="nfa, written in code characters"
    />
  );
}

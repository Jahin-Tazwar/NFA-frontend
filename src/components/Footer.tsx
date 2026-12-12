import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

/** A giant wordmark whose width and weight follow the pointer across the variable font's axes. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 90, damping: 20 });
  const settings = useTransform(sx, (v) => `"wdth" ${75 + v * 37.5}, "wght" ${200 + (1 - Math.abs(v - 0.5) * 2) * 600}`);

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden border-t border-line/60"
      onPointerMove={(e) => {
        if (reduce || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
      }}
      onPointerLeave={() => px.set(0.5)}
    >
      <div className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <p className="max-w-[34ch] text-mute">
            Built in C. Compiled to WebAssembly. Explained before it was coded.
          </p>
          <ul className="space-y-2 text-mute">
            <li>
              <a className="transition-colors hover:text-paper" href="https://github.com/Jahin-Tazwar/NFA" target="_blank" rel="noreferrer">
                Interpreter source
              </a>
            </li>
            <li>
              <a className="transition-colors hover:text-paper" href="https://github.com/Jahin-Tazwar/NFA-frontend" target="_blank" rel="noreferrer">
                Website source
              </a>
            </li>
          </ul>
          <p className="text-sm text-faint md:text-right">
            Fonts: Martian Mono and Instrument Sans.
            <br />
            Colors: NFA’s own token types.
          </p>
        </div>
      </div>
      <motion.p
        aria-hidden="true"
        className="pointer-events-none mt-16 translate-y-[12%] select-none whitespace-nowrap text-center font-display text-[clamp(6rem,26vw,22rem)] leading-[0.85] text-paper md:mt-20"
        style={{ fontVariationSettings: reduce ? '"wdth" 112.5, "wght" 800' : settings, letterSpacing: '-0.06em' }}
      >
        nfa<span className="text-num">.</span>
      </motion.p>
    </footer>
  );
}

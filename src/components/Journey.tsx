import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { MILESTONES } from '../lib/journey';
import { tokenize } from '../lib/highlight';
import { ScrambleText } from './ScrambleText';

const TEXT_COLOR = { kw: 'text-kw', id: 'text-id', num: 'text-num', str: 'text-str', op: 'text-op' } as const;
const BG_COLOR = { kw: 'bg-kw', id: 'bg-id', num: 'bg-num', str: 'bg-str', op: 'bg-op' } as const;

export function Code({ code, className = '', wrap = false }: { code: string; className?: string; wrap?: boolean }) {
  return (
    <pre className={`code ${wrap ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto whitespace-pre'} ${className}`}>
      {tokenize(code).map((t, i) => (
        <span key={i} className={t.k === 'ws' ? undefined : `t-${t.k}`}>
          {t.t}
        </span>
      ))}
    </pre>
  );
}

export function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(0);
  const [edge, setEdge] = useState(20);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      // Line up with the page's max-w-7xl wrap (80rem, px-5 / md:px-8), scrollbar excluded
      const vw = document.documentElement.clientWidth;
      setEdge(vw >= 768 ? Math.max(32, (vw - 1280) / 2 + 32) : 20);
      setOverflow(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -overflow]);
  const lineScale = useTransform(smooth, [0, 1], [0.04, 1]);

  return (
    <section id="journey" ref={sectionRef} className="relative" style={{ height: `calc(100svh + ${overflow}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-14">
        <motion.div ref={trackRef} style={{ x }} className="relative flex w-max items-stretch will-change-transform">
          {/* The timeline line, filling in as you travel along it */}
          <div className="absolute left-0 right-0 top-[5rem] h-px bg-line" aria-hidden="true" />
          <motion.div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[5rem] h-px origin-left bg-paper/60"
            style={{ scaleX: lineScale }}
          />

          <div className="flex shrink-0 flex-col pr-10" style={{ paddingLeft: edge, width: `min(${edge + 480}px, 88vw)` }}>
            <ScrambleText as="h2" text="The journey" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />
            <div className="mt-[4.5rem] space-y-4 text-lg leading-relaxed text-mute">
              <p>
                From the first token to a working, Turing-complete language running in a browser took five days.
                Then came strings, arrays, a first look at virtual machines, and a decision to start over.
              </p>
            </div>
          </div>

          {MILESTONES.map((m) => (
            <article
              key={m.title}
              className="group flex w-[min(84vw,400px)] shrink-0 flex-col border-l border-line/60 px-7 md:w-[420px] md:px-9"
            >
              <p className={`display text-[2.6rem] leading-none ${TEXT_COLOR[m.color]}`} style={{ fontVariationSettings: '"wdth" 75' }}>
                {m.date}
              </p>
              <div className="relative mt-[2.15rem] h-4">
                <span
                  className={`absolute -left-[calc(1.75rem+5px)] top-0 h-[9px] w-[9px] rounded-full md:-left-[calc(2.25rem+5px)] ${BG_COLOR[m.color]}`}
                  aria-hidden="true"
                />
              </div>
              <p className="code mt-1 text-xs text-faint">{m.day}</p>
              <h3 className="mt-2 text-xl font-semibold leading-snug text-paper">{m.title}</h3>
              <p className="mt-3 text-[0.97rem] leading-relaxed text-mute">{m.text}</p>
              <Code
                code={m.code}
                wrap
                className="mt-6 rounded-xl border border-line bg-ink-2/70 p-4 text-[0.74rem] transition-colors group-hover:border-faint"
              />
            </article>
          ))}

          <article className="flex w-[min(84vw,400px)] shrink-0 flex-col border-l border-line/60 px-7 pr-[12vw] md:w-[460px] md:px-9">
            <p className="display text-[2.6rem] leading-none text-paper" style={{ fontVariationSettings: '"wdth" 75' }}>
              Now
            </p>
            <div className="relative mt-[2.15rem] h-4">
              <span className="absolute -left-[calc(1.75rem+5px)] top-0 h-[9px] w-[9px] rounded-full bg-paper md:-left-[calc(2.25rem+5px)]">
                <span className="absolute -inset-[5px] rounded-full border border-paper/40" />
              </span>
            </div>
            <p className="code mt-1 text-xs text-faint">No deadline</p>
            <h3 className="mt-2 text-xl font-semibold leading-snug text-paper">Still going, slowly</h3>
            <p className="mt-3 text-[0.97rem] leading-relaxed text-mute">
              The bytecode VM is on hold: it adds a lot of complexity for what it would teach right now. The next
              big step is probably the C++ rebuild, and that will take as long as it takes. The playground below
              runs the tree-walking interpreter.
            </p>
          </article>
        </motion.div>
      </div>
    </section>
  );
}

import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useKeyframes } from '../lib/keyframes';
import { useRef } from 'react';
import { GlyphWordmark } from './GlyphWordmark';
import { Magnetic } from './Magnetic';
import { scrollToId } from '../lib/scroll';

const HEADLINE = ['I wrote a programming', 'language from scratch', 'to learn how they work.'];

export function Hero() {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const canvasY = useKeyframes(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const canvasOpacity = useKeyframes(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.15]);

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section id="top" ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden pt-14">
      <motion.div style={{ y: canvasY, opacity: canvasOpacity }} className="relative mt-4 md:mt-6">
        <GlyphWordmark
          reduceMotion={reduce}
          className="block h-[34svh] w-full cursor-crosshair touch-pan-y sm:h-[40svh] md:h-[46svh]"
        />
      </motion.div>

      <div className="mx-auto mt-auto grid w-full max-w-7xl gap-10 px-5 pb-14 pt-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16 md:px-8 md:pb-16">
        <h1 className="display text-[clamp(1.3rem,6.2vw,3rem)] text-paper lg:text-[clamp(1.75rem,3.3vw,3.4rem)]" aria-label={HEADLINE.join(' ')}>
          {HEADLINE.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]" aria-hidden="true">
              <motion.span
                className="block"
                initial={reduce ? false : { y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.9 + i * 0.12, ease }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.35, ease }}
        >
          <p className="max-w-[46ch] text-lg leading-relaxed text-mute">
            NFA has a hand-written lexer, parser and interpreter in about 2,000 lines of C. It's compiled to
            WebAssembly, so every program on this page runs on the real interpreter, in your browser.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#playground"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId('playground');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-num px-6 py-3 font-semibold text-ink transition-transform active:scale-[0.97]"
              >
                Run some code
              </a>
            </Magnetic>
            <Magnetic strength={0.2}>
              <a
                href="#pipeline"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId('pipeline');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium text-paper transition-colors hover:border-mute active:scale-[0.97]"
              >
                See how it works
              </a>
            </Magnetic>
          </div>
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="pointer-events-none absolute right-5 top-20 hidden max-w-[20ch] text-right text-sm leading-snug text-faint md:right-8 md:block"
      >
        Move through the letters. Click to scatter them.
      </motion.p>
    </section>
  );
}

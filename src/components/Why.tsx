import { useRef } from 'react';
import { motion, useScroll, type MotionValue } from 'motion/react';
import { useKeyframes } from '../lib/keyframes';
import { ScrambleText } from './ScrambleText';

const QUOTE =
  'The goal is not to finish the language. The goal is to understand it deeply enough to rebuild it from memory.';

const RULE_COLORS = ['bg-kw', 'bg-id', 'bg-num', 'bg-str'];

const RULES = [
  {
    title: 'Explain it before writing it',
    text: 'Every feature started as a description of how it should work: the grammar rule, the AST node, what the evaluator does with it.',
  },
  {
    title: 'Small steps, never autopilot',
    text: 'One feature at a time, small diffs, no generated subsystems. If a step can’t be explained back, it was too big.',
  },
  {
    title: 'Find the layer that owns the bug',
    text: 'Lexer, parser, AST, evaluator or symbol table. Naming the layer first stops blind fixes.',
  },
  {
    title: 'Understanding over progress',
    text: 'If I couldn’t roughly rebuild a feature from memory afterwards, the explanation moved too fast.',
  },
];

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useKeyframes(progress, range, [0.14, 1]);
  const y = useKeyframes(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

export function Why() {
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const { scrollYProgress } = useScroll({ target: quoteRef, offset: ['start 85%', 'end 45%'] });
  const words = QUOTE.split(' ');

  return (
    <section id="why" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
      <ScrambleText as="h2" text="Why build a language?" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div className="space-y-5 text-lg leading-relaxed text-mute prose-measure">
          <p>
            I use programming languages every day without knowing what happens between pressing run and seeing
            output. That gap bothered me.
          </p>
          <p>
            So NFA is built by hand, one layer at a time: no parser generators, no frameworks, just C and the
            standard library. It isn't meant to be fast or complete. It's meant to be understood, by the person
            writing it.
          </p>
        </div>

        <figure>
          <blockquote
            ref={quoteRef}
            className="display relative text-[clamp(1.5rem,2.7vw,2.4rem)] font-medium leading-[1.2] text-paper"
            style={{ fontVariationSettings: '"wdth" 80' }}
          >
            {words.map((w, i) => (
              <Word
                key={i}
                word={w}
                progress={scrollYProgress}
                range={[i / words.length, Math.min(1, (i + 2) / words.length)]}
              />
            ))}
          </blockquote>
        </figure>
      </div>

      <div className="mt-28">
        <h3 className="text-2xl font-semibold text-paper">The rules I set for myself</h3>
        <ul className="mt-8 border-t border-line">
          {RULES.map((r, i) => (
            <li
              key={r.title}
              className="group grid gap-2 border-b border-line py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-20"
            >
              <p
                className="display flex items-baseline gap-4 text-[clamp(1.15rem,1.9vw,1.6rem)] font-medium leading-snug text-paper"
                style={{ fontVariationSettings: '"wdth" 80' }}
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 -translate-y-[0.15em] rounded-[3px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left group-hover:scale-x-[2.2] ${RULE_COLORS[i]}`}
                  aria-hidden="true"
                />
                {r.title}
              </p>
              <p className="max-w-[52ch] leading-relaxed text-mute md:pt-1">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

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
          <figcaption className="mt-5 text-sm text-faint">The golden rule, from the project’s README</figcaption>
        </figure>
      </div>

      <div className="mt-24">
        <h3 className="text-sm text-mute">The rules I set for myself</h3>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map((r, i) => (
            <motion.li
              key={r.title}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group relative bg-ink p-6 transition-colors hover:bg-ink-2"
            >
              <span className={`block h-1.5 w-8 rounded-full ${RULE_COLORS[i]}`} aria-hidden="true" />
              <p className="mt-6 font-semibold text-paper">{r.title}</p>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-mute">{r.text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

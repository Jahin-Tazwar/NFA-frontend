import { motion } from 'motion/react';
import { ArrowRight, Check, Pause, type LucideIcon } from 'lucide-react';
import { ScrambleText } from './ScrambleText';

type State = 'done' | 'paused' | 'next';
const ITEMS: { label: string; note: string; state: State }[] = [
  { label: 'Lexer, parser and AST', note: 'Hand-written recursive descent', state: 'done' },
  { label: 'Tree-walking evaluator', note: 'Scopes, recursion, functions as values', state: 'done' },
  { label: 'Strings, arrays and built-ins', note: 'print, len, indexing, concatenation', state: 'done' },
  { label: 'WebAssembly build', note: 'Emscripten, running this page', state: 'done' },
  { label: 'Unified Value type', note: 'A tagged union for every runtime value', state: 'done' },
  { label: 'Rebuild in C++, from memory', note: 'Probably next. The real test of understanding', state: 'next' },
  { label: 'Closures', note: 'Functions that remember where they were made', state: 'next' },
  { label: 'Memory cleanup', note: 'Freeing the AST, ownership, leak checks', state: 'next' },
  { label: 'Modules and imports', note: 'import math', state: 'next' },
  { label: 'Bytecode compiler and stack VM', note: 'Opcodes and a constant pool exist. Paused: too much complexity for now', state: 'paused' },
  { label: 'Garbage collection', note: 'Maybe, much later', state: 'paused' },
];

const MARK: Record<State, { Icon: LucideIcon; cls: string; text: string }> = {
  done: { Icon: Check, cls: 'text-str border-str/40 bg-str/10', text: 'Done' },
  next: { Icon: ArrowRight, cls: 'text-num border-num/40 bg-num/10', text: 'Next' },
  paused: { Icon: Pause, cls: 'text-faint border-line', text: 'On hold' },
};

export function Roadmap() {
  return (
    <section id="next" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-36">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ScrambleText as="h2" text="What comes next" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-mute">
            The language already works. The next big step is probably rebuilding it in C++, from memory, and that
            will take a while.
          </p>
          <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-mute">
            A bytecode VM got started and is on hold: it adds a lot of complexity for a learning project. Nothing
            here has a deadline. Each step happens when the one before it is understood.
          </p>
        </div>

        <ol className="relative">
          {ITEMS.map((it, i) => {
            const m = MARK[it.state];
            return (
              <motion.li
                key={it.label}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.55, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-start gap-4 border-b border-line/60 py-5 transition-colors hover:bg-ink-2/40"
              >
                <span
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm ${m.cls}`}
                  aria-hidden="true"
                >
                  <m.Icon size={14} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${it.state === 'paused' ? 'text-mute' : 'text-paper'}`}>{it.label}</p>
                  <p className="mt-1 text-[0.95rem] text-faint">{it.note}</p>
                </div>
                <span className="sr-only shrink-0 pt-1 text-xs text-faint sm:not-sr-only">{m.text}</span>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

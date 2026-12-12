import { useState } from 'react';
import { motion, useScroll, useMotionValueEvent, useSpring } from 'motion/react';
import { scrollToId } from '../lib/scroll';

const LINKS = [
  { id: 'why', label: 'Why' },
  { id: 'pipeline', label: 'How it works' },
  { id: 'journey', label: 'Journey' },
  { id: 'tour', label: 'Tour' },
  { id: 'playground', label: 'Playground' },
];

export function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled ? 'border-b border-line/70 bg-ink/75 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-5 md:px-8" aria-label="Main">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToId('top');
          }}
          className="display text-lg font-bold text-paper"
          style={{ fontVariationSettings: '"wdth" 112.5' }}
        >
          nfa<span className="text-num">.</span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(l.id);
                }}
                className="rounded-full px-3 py-1.5 text-sm text-mute transition-colors hover:bg-ink-3 hover:text-paper"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="https://github.com/Jahin-Tazwar/NFA"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line px-3.5 py-1.5 text-sm text-paper transition-colors hover:border-mute"
        >
          Source on GitHub
        </a>
      </nav>
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 h-px w-full origin-left bg-num"
        style={{ scaleX: progress }}
      />
    </header>
  );
}

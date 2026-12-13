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

  const [active, setActive] = useState<string | null>(null);

  useMotionValueEvent(scrollY, 'change', (v) => {
    setScrolled(v > 40);
    // The section under the middle of the screen is the one being read
    const mid = window.innerHeight / 2;
    let hit: string | null = null;
    for (const l of LINKS) {
      const r = document.getElementById(l.id)?.getBoundingClientRect();
      if (r && r.top <= mid && r.bottom > mid) hit = l.id;
    }
    setActive((prev) => (prev === hit ? prev : hit));
  });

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
                aria-current={active === l.id ? 'true' : undefined}
                className={`relative block rounded-full px-3 py-1.5 text-sm transition-colors hover:text-paper ${
                  active === l.id ? 'text-paper' : 'text-mute'
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-ink-3"
                    transition={{ type: 'spring', duration: 0.45, bounce: 0 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href="https://github.com/Jahin-Tazwar/NFA"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line px-3.5 py-1.5 text-sm text-paper transition-[border-color,transform] hover:border-mute active:scale-[0.97]"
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

import { COMMITS } from '../lib/journey';

const COLORS = ['text-kw', 'text-id', 'text-num', 'text-str', 'text-op'];

/** Real commit messages from the interpreter's history, scrolling past. */
export function CommitMarquee() {
  const items = [...COMMITS, ...COMMITS];
  return (
    <div
      className="marquee relative overflow-hidden border-y border-line/70 bg-ink-2/40 py-4"
      style={{ ['--marquee-duration' as string]: '90s' }}
      aria-label="Commit messages from the project's history"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <ul className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
        {items.map((msg, i) => (
          <li key={i} className="code flex items-center gap-3 text-[0.8rem] text-mute" aria-hidden={i >= COMMITS.length}>
            <span className="text-faint">git commit -m</span>
            <span className={COLORS[i % COLORS.length]}>"{msg}"</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

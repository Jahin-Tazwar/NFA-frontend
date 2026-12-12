import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TOUR } from '../lib/examples';
import { runNfa, type RunResult } from '../lib/nfa';
import { CodeEditor } from './CodeEditor';
import { OutputConsole, statusText } from './OutputConsole';
import { ScrambleText } from './ScrambleText';

export function Tour({ onOpenInPlayground }: { onOpenInPlayground: (code: string) => void }) {
  const [active, setActive] = useState(0);
  const [codes, setCodes] = useState(() => TOUR.map((t) => t.code));
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const [started, setStarted] = useState(false);

  const item = TOUR[active];
  const code = codes[active];

  const run = useCallback(async (src: string) => {
    setRunning(true);
    const r = await runNfa(src);
    setResult(r);
    setRunId((n) => n + 1);
    setRunning(false);
  }, []);

  // Run the snippet whenever a new feature is picked, once the section has been reached.
  useEffect(() => {
    if (started) run(codes[active]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, started]);

  return (
    <section id="tour" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-36">
      <motion.div onViewportEnter={() => setStarted(true)} viewport={{ once: true, margin: '-20%' }}>
        <ScrambleText as="h2" text="A quick tour" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-mute">
          NFA borrows its look from C and Rust and stays small. Pick a feature: its example runs straight away, and
          you can edit it.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        <div role="tablist" aria-label="Language features" className="scroll-thin -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {TOUR.map((t, i) => {
            const selected = i === active;
            return (
              <button
                key={t.id}
                role="tab"
                id={`tour-tab-${t.id}`}
                aria-selected={selected}
                aria-controls="tour-panel"
                onClick={() => setActive(i)}
                className={`relative shrink-0 rounded-xl px-4 py-3 text-left transition-colors lg:w-full ${
                  selected ? 'text-paper' : 'text-mute hover:bg-ink-2 hover:text-paper'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="tour-pill"
                    className="absolute inset-0 rounded-xl border border-line bg-ink-2"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="relative whitespace-nowrap font-medium">{t.title}</span>
              </button>
            );
          })}
        </div>

        <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${item.id}`} className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.p
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="max-w-[60ch] leading-relaxed text-mute"
            >
              {item.text}
            </motion.p>
          </AnimatePresence>

          <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-ink-2/60">
            <div className="grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <CodeEditor
                key={item.id}
                value={code}
                onChange={(v) => setCodes((cs) => cs.map((c, i) => (i === active ? v : c)))}
                onRun={() => run(code)}
                label={`Example code: ${item.title}`}
                className="h-[240px] border-b border-line md:border-b-0 md:border-r"
              />
              <div className="flex min-h-[160px] flex-col">
                <div className="flex items-center justify-between border-b border-line/60 px-4 py-2 text-xs text-faint">
                  <span>Output</span>
                  <span aria-live="polite">{statusText(result, running)}</span>
                </div>
                <OutputConsole
                  result={result}
                  running={running}
                  runId={runId}
                  className="flex-1 p-4"
                  emptyText="Scroll here and it runs."
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
              <button
                onClick={() => run(code)}
                disabled={running}
                className="rounded-full bg-paper px-4 py-1.5 text-sm font-semibold text-ink transition active:scale-[0.97] disabled:opacity-60"
              >
                Run again
              </button>
              <button
                onClick={() => onOpenInPlayground(code)}
                className="rounded-full border border-line px-4 py-1.5 text-sm text-paper transition-colors hover:border-mute"
              >
                Open in playground
              </button>
              <span className="ml-auto hidden text-xs text-faint sm:inline">Ctrl + Enter runs from the editor</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EXAMPLES } from '../lib/examples';
import { runNfa, type RunResult } from '../lib/nfa';
import { CodeEditor } from './CodeEditor';
import { OutputConsole, statusText } from './OutputConsole';
import { ScrambleText } from './ScrambleText';

export function encodeCode(code: string) {
  const bytes = new TextEncoder().encode(code);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCode(s: string): string | null {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

type Props = {
  code: string;
  setCode: (c: string) => void;
  /** Bumped when another section loads code in, so the playground runs it */
  externalLoad: number;
};

export function Playground({ code, setCode, externalLoad }: Props) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const [copied, setCopied] = useState(false);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);
  const activeExample = EXAMPLES.find((e) => e.code === code)?.id;
  const codeRef = useRef(code);
  codeRef.current = code;

  const run = useCallback(async () => {
    setRunning(true);
    const r = await runNfa(codeRef.current);
    setResult(r);
    setRunId((n) => n + 1);
    setRunning(false);
    setFlash(r.status === 'ok' ? 'ok' : 'err');
    window.setTimeout(() => setFlash(null), 700);
  }, []);

  useEffect(() => {
    if (externalLoad > 0) run();
  }, [externalLoad, run]);

  const share = async () => {
    const url = `${location.origin}${location.pathname}#code=${encodeCode(code)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      history.replaceState(null, '', url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="playground" className="relative border-t border-line/60 bg-ink-2/30">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <ScrambleText as="h2" text="Playground" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />
            <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-mute">
              Write NFA and run it on the real interpreter, compiled to WebAssembly and running in a background
              thread. Infinite loops get stopped after three seconds.
            </p>
          </div>
        </div>

        <div className="scroll-thin -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Examples">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              onClick={() => setCode(ex.code)}
              title={ex.blurb}
              aria-pressed={activeExample === ex.id}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors ${
                activeExample === ex.id
                  ? 'border-num bg-num/10 text-num'
                  : 'border-line text-mute hover:border-mute hover:text-paper'
              }`}
            >
              {ex.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="relative flex flex-col border-b border-line lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-3 border-b border-line/60 px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-kw/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-num/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-str/70" />
              </span>
              <span className="code text-xs text-mute">main.nfa</span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={share}
                  className="rounded-full px-3 py-1 text-xs text-mute transition-colors hover:bg-ink-3 hover:text-paper"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? 'y' : 'n'}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="inline-block"
                    >
                      {copied ? 'Link copied' : 'Copy link'}
                    </motion.span>
                  </AnimatePresence>
                </button>
                <button
                  onClick={run}
                  disabled={running}
                  className="inline-flex items-center gap-2 rounded-full bg-num px-4 py-1.5 text-sm font-semibold text-ink transition active:scale-[0.97] disabled:opacity-70"
                >
                  <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                    <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
                  </svg>
                  {running ? 'Running' : 'Run'}
                  <kbd className="code hidden rounded bg-ink/15 px-1.5 text-[10px] font-normal sm:inline">Ctrl ↵</kbd>
                </button>
              </div>
            </div>
            {/* A beam sweeps across while the program runs */}
            <div className="relative h-px overflow-hidden" aria-hidden="true">
              {running && (
                <motion.div
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-num to-transparent"
                  initial={{ x: '-100%' }}
                  animate={{ x: '300%' }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </div>
            <CodeEditor value={code} onChange={setCode} onRun={run} label="NFA source code" className="h-[440px] md:h-[520px]" />
          </div>

          <div className="relative flex min-h-[260px] flex-col">
            <div className="flex items-center justify-between border-b border-line/60 px-4 py-3 text-xs">
              <span className="text-mute">Output</span>
              <span
                className={`transition-colors ${
                  result?.status === 'ok' ? 'text-str' : result && !running ? 'text-err' : 'text-faint'
                }`}
                aria-live="polite"
              >
                {statusText(result, running)}
              </span>
            </div>
            <OutputConsole
              result={result}
              running={running}
              runId={runId}
              className="flex-1 p-5 lg:max-h-[520px]"
              emptyText="Press Run, or Ctrl + Enter in the editor."
            />
            <AnimatePresence>
              {flash && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className={`pointer-events-none absolute inset-0 ${
                    flash === 'ok'
                      ? 'bg-[radial-gradient(ellipse_at_top,rgba(166,232,142,0.18),transparent_60%)]'
                      : 'bg-[radial-gradient(ellipse_at_top,rgba(255,138,122,0.2),transparent_60%)]'
                  }`}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

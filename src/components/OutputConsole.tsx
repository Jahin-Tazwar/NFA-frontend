import { motion, useReducedMotion } from 'motion/react';
import type { RunResult } from '../lib/nfa';

type Props = {
  result: RunResult | null;
  running: boolean;
  runId: number;
  className?: string;
  emptyText?: string;
};

export function statusText(result: RunResult | null, running: boolean) {
  if (running) return 'Running…';
  if (!result) return 'Not run yet';
  if (result.status === 'ok') return `Finished in ${result.ms < 1 ? '<1' : result.ms.toFixed(1)} ms`;
  if (result.status === 'timeout') return 'Stopped: took too long';
  if (result.status === 'unavailable') return 'Interpreter unavailable';
  return 'Stopped with an error';
}

export function OutputConsole({ result, running, runId, className = '', emptyText = 'Output appears here.' }: Props) {
  const reduce = useReducedMotion();
  const lines = result?.lines ?? [];
  // Stagger only short outputs; long ones appear at once so they don't feel slow.
  const stagger = reduce || lines.length > 40 ? 0 : Math.min(0.045, 0.6 / Math.max(1, lines.length));

  return (
    <div
      className={`code scroll-thin overflow-auto text-[0.85rem] ${className}`}
      data-lenis-prevent
      role="log"
      aria-live="polite"
      aria-busy={running}
    >
      {!result && !running && <p className="text-faint">{emptyText}</p>}
      {result && lines.length === 0 && <p className="text-faint">The program ran but printed nothing.</p>}
      <div key={runId}>
        {lines.map((l, i) => (
          <motion.div
            key={i}
            initial={reduce ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * stagger, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`whitespace-pre-wrap break-words ${
              l.kind === 'err' ? 'text-err' : l.kind === 'note' ? 'text-faint' : 'text-paper'
            }`}
          >
            {l.text || ' '}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

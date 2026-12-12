export type OutputLine = { text: string; kind: 'out' | 'err' | 'note' };
export type RunStatus = 'ok' | 'error' | 'timeout' | 'unavailable';
export type RunResult = { lines: OutputLine[]; status: RunStatus; ms: number };

const WORKER_URL = `${import.meta.env.BASE_URL}nfa-worker.js`;
const TIMEOUT_MS = 3000;

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (r: RunResult) => void>();

function spawn(): Worker {
  const w = new Worker(WORKER_URL);
  w.onmessage = (e: MessageEvent) => {
    const { id, type, lines, status, ms } = e.data ?? {};
    if (type !== 'result') return;
    const resolve = pending.get(id);
    if (!resolve) return;
    pending.delete(id);
    resolve({ lines, status, ms });
  };
  w.onerror = () => {
    pending.forEach((resolve) =>
      resolve({
        lines: [{ text: 'The interpreter could not start. Reload the page to try again.', kind: 'err' }],
        status: 'unavailable',
        ms: 0,
      }),
    );
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  return w;
}

function getWorker(): Worker {
  if (!worker) worker = spawn();
  return worker;
}

/** Load and compile the WASM ahead of the first run. */
export function warmUp() {
  try {
    getWorker().postMessage({ type: 'warm', id: -1 });
  } catch {
    /* ignored: the first real run reports the problem */
  }
}

export function runNfa(code: string, timeoutMs = TIMEOUT_MS): Promise<RunResult> {
  const id = ++seq;
  const w = getWorker();

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      if (!pending.has(id)) return;
      pending.delete(id);
      // The program is stuck (usually an infinite loop). Kill it and start a fresh worker.
      w.terminate();
      if (worker === w) worker = null;
      resolve({
        lines: [
          {
            text: `Stopped after ${timeoutMs / 1000} s. Check for a while loop whose condition never becomes false.`,
            kind: 'err',
          },
        ],
        status: 'timeout',
        ms: timeoutMs,
      });
    }, timeoutMs);

    pending.set(id, (r) => {
      window.clearTimeout(timer);
      resolve(r);
    });
    w.postMessage({ type: 'run', id, code });
  });
}

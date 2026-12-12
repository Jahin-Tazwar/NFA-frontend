/*
 * Runs NFA programs off the main thread.
 *
 * The interpreter calls exit(1) on runtime errors, which kills an Emscripten
 * instance for good. So every run gets a fresh instance, created from a
 * WebAssembly.Module that is compiled once and reused. An infinite loop only
 * blocks this worker; the page terminates it after a timeout.
 */
importScripts('nfa.js');

const MAX_LINES = 2000;
const wasmModulePromise = fetch(new URL('nfa.wasm', self.location.href))
  .then((r) => {
    if (!r.ok) throw new Error('nfa.wasm request failed: ' + r.status);
    return r.arrayBuffer();
  })
  .then((bytes) => WebAssembly.compile(bytes));

function classify(text) {
  return /^(Error|Expected)\b/.test(text) ? 'err' : 'out';
}

self.onmessage = async (event) => {
  const { id, code, type } = event.data || {};

  if (type === 'warm') {
    try {
      await wasmModulePromise;
      self.postMessage({ id, type: 'ready' });
    } catch (err) {
      self.postMessage({ id, type: 'ready', error: String(err && err.message) });
    }
    return;
  }

  const lines = [];
  let truncated = false;
  const push = (text, kind) => {
    if (lines.length >= MAX_LINES) {
      truncated = true;
      return;
    }
    lines.push({ text, kind: kind || classify(text) });
  };

  const t0 = performance.now();
  let status = 'ok';

  try {
    const wasmModule = await wasmModulePromise;
    const instance = await self.createNfaModule({
      print: (text) => push(text),
      printErr: (text) => push(text, 'err'),
      instantiateWasm(imports, done) {
        WebAssembly.instantiate(wasmModule, imports).then((inst) => done(inst, wasmModule));
        return {};
      },
    });

    const ret = instance.ccall('run_nfa', 'string', ['string'], [code]);
    if (ret && ret.trim()) push(ret.trim());
  } catch (err) {
    if (err && err.name === 'ExitStatus') {
      status = 'error';
    } else {
      status = 'error';
      push('Runtime crashed: ' + ((err && err.message) || String(err)), 'err');
    }
  }

  if (status === 'ok' && lines.some((l) => l.kind === 'err')) status = 'error';
  if (truncated) lines.push({ text: 'Output cut off after ' + MAX_LINES + ' lines.', kind: 'note' });

  self.postMessage({ id, type: 'result', lines, status, ms: performance.now() - t0 });
};

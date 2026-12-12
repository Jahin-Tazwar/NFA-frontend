/** A small tokenizer that mirrors NFA's lexer closely enough to color code. */
export type TokKind = 'kw' | 'id' | 'builtin' | 'num' | 'str' | 'op' | 'punc' | 'com' | 'ws';
export type Tok = { k: TokKind; t: string };

const KEYWORDS = new Set(['let', 'fn', 'if', 'else', 'while']);
const BUILTINS = new Set(['print', 'len']);
const TWO_CHAR_OPS = new Set(['==', '!=', '<=', '>=', '&&', '||']);
const ONE_CHAR_OPS = new Set(['+', '-', '*', '/', '%', '=', '<', '>', '!']);

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];

    if (c === '/' && src[i + 1] === '/') {
      let j = i;
      while (j < src.length && src[j] !== '\n') j++;
      out.push({ k: 'com', t: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/\s/.test(c)) {
      let j = i;
      while (j < src.length && /\s/.test(src[j])) j++;
      out.push({ k: 'ws', t: src.slice(i, j) });
      i = j;
      continue;
    }
    if (c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== '"' && src[j] !== '\n') j++;
      if (src[j] === '"') j++;
      out.push({ k: 'str', t: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9]/.test(src[j])) j++;
      out.push({ k: 'num', t: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);
      out.push({ k: KEYWORDS.has(word) ? 'kw' : BUILTINS.has(word) ? 'builtin' : 'id', t: word });
      i = j;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (TWO_CHAR_OPS.has(two)) {
      out.push({ k: 'op', t: two });
      i += 2;
      continue;
    }
    out.push({ k: ONE_CHAR_OPS.has(c) ? 'op' : 'punc', t: c });
    i++;
  }
  return out;
}

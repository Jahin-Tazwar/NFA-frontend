import { useMemo, useRef, type KeyboardEvent } from 'react';
import { tokenize } from '../lib/highlight';

type Props = {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  label: string;
  className?: string;
};

function insertText(el: HTMLTextAreaElement, text: string) {
  el.focus();
  // execCommand keeps the browser's native undo stack intact
  if (!document.execCommand('insertText', false, text)) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/**
 * A plain textarea layered over a syntax-highlighted <pre>. Tab indents,
 * Enter keeps indentation, Ctrl/⌘+Enter runs. Press Esc, then Tab, to move focus on.
 */
export function CodeEditor({ value, onChange, onRun, label, className = '' }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const escaped = useRef(false);

  const tokens = useMemo(() => tokenize(value), [value]);
  const lineCount = value.split('\n').length;

  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) preRef.current.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`;
    if (gutterRef.current) gutterRef.current.style.transform = `translateY(${-ta.scrollTop}px)`;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === 'Escape') {
      escaped.current = true;
      return;
    }
    if (e.key === 'Tab' && !escaped.current && !e.shiftKey) {
      e.preventDefault();
      insertText(ta, '  ');
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      const indent = line.match(/^\s*/)?.[0] ?? '';
      const extra = /\{\s*$/.test(line) ? '  ' : '';
      e.preventDefault();
      insertText(ta, '\n' + indent + extra);
      return;
    }
    escaped.current = false;
  };

  return (
    <div className={`relative flex overflow-hidden ${className}`}>
      <div className="relative w-11 shrink-0 overflow-hidden border-r border-line/60 bg-ink/40" aria-hidden="true">
        <div ref={gutterRef} className="editor-layer !px-0 text-right text-faint">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} className="pr-3">
              {i + 1}
            </div>
          ))}
        </div>
      </div>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <pre ref={preRef} className="editor-layer pointer-events-none absolute left-0 top-0 min-w-full" aria-hidden="true">
          {tokens.map((t, i) => (
            <span key={i} className={t.k === 'ws' ? undefined : `t-${t.k}`}>
              {t.t}
            </span>
          ))}
          {'\n'}
        </pre>
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={label}
          data-lenis-prevent
          className="editor-layer editor-input scroll-thin absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
}

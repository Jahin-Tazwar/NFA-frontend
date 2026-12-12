import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

const GLYPHS = '{}[]()<>=+-*/%!&|;:01234567890abcdefxyz_';

type Props = {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'p';
  duration?: number;
  delay?: number;
};

/**
 * Decodes text left to right out of random code glyphs, the way a lexer
 * resolves a stream of characters into something meaningful.
 */
export function ScrambleText({ text, className, as: Tag = 'span', duration = 900, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? text : text.replace(/\S/g, ' '));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setShown(text);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + delay;
      const t = Math.max(0, (now - start) / duration);
      const resolved = Math.floor(t * text.length);
      let s = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || i < resolved) s += ch;
        else if (i < resolved + 6) s += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        else s += ' ';
      }
      setShown(s);
      if (resolved < text.length) raf = requestAnimationFrame(tick);
      else setShown(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, text, duration, delay, reduce]);

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
}

import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { CommitMarquee } from './components/CommitMarquee';
import { Why } from './components/Why';
import { Pipeline } from './components/Pipeline';
import { Journey } from './components/Journey';
import { Tour } from './components/Tour';
import { Playground, decodeCode } from './components/Playground';
import { Roadmap } from './components/Roadmap';
import { Footer } from './components/Footer';
import { EXAMPLES } from './lib/examples';
import { warmUp } from './lib/nfa';
import { scrollToId, setLenis } from './lib/scroll';

const STORAGE_KEY = 'nfa-playground-code';

function initialCode(): { code: string; fromLink: boolean } {
  const match = location.hash.match(/^#code=(.+)$/);
  if (match) {
    const decoded = decodeCode(match[1]);
    if (decoded !== null) return { code: decoded, fromLink: true };
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { code: saved, fromLink: false };
  } catch {
    /* storage can be blocked; fall through */
  }
  return { code: EXAMPLES[0].code, fromLink: false };
}

export default function App() {
  const [{ code: startCode, fromLink }] = useState(initialCode);
  const [code, setCode] = useState(startCode);
  const [externalLoad, setExternalLoad] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    if (!reduce) {
      lenis = new Lenis({ autoRaf: true, lerp: 0.11, wheelMultiplier: 0.95 });
      setLenis(lenis);
    }
    const idle = window.setTimeout(warmUp, 800);

    if (fromLink) {
      window.setTimeout(() => {
        scrollToId('playground');
        setExternalLoad((n) => n + 1);
      }, 400);
    } else if (location.hash.length > 1) {
      const id = location.hash.slice(1);
      window.setTimeout(() => scrollToId(id), 300);
    }

    return () => {
      window.clearTimeout(idle);
      lenis?.destroy();
      setLenis(null);
    };
  }, [fromLink]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, code);
      } catch {
        /* ignore */
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [code]);

  const openInPlayground = useCallback((src: string) => {
    setCode(src);
    setExternalLoad((n) => n + 1);
    scrollToId('playground');
  }, []);

  return (
    <div className="grain">
      <a
        href="#playground"
        className="sr-only z-[70] rounded-full bg-num px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the playground
      </a>
      <Nav />
      <main>
        <Hero />
        <CommitMarquee />
        <Why />
        <Pipeline />
        <Journey />
        <Tour onOpenInPlayground={openInPlayground} />
        <Playground code={code} setCode={setCode} externalLoad={externalLoad} />
        <Roadmap />
      </main>
      <Footer />
    </div>
  );
}

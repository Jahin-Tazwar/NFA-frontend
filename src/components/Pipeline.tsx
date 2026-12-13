import { useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ScrambleText } from './ScrambleText';
import { useKeyframes } from '../lib/keyframes';

/*
 * One line of NFA, followed through the interpreter as you scroll:
 * characters → tokens → syntax tree → evaluated value → bytecode on a stack VM.
 * Everything lives in an 800×440 stage that is scaled to fit.
 */

const STAGE_W = 800;
const STAGE_H = 440;
const SOURCE = 'let x = 2 + 3 * 4';
const FONT_PX = 28;

const COLOR = {
  kw: '#ff7aa8',
  id: '#7cc6ff',
  num: '#ffc861',
  op: '#b8a4ff',
  paper: '#ece9f5',
};

type TokenDef = {
  text: string;
  kind: 'kw' | 'id' | 'num' | 'op';
  name: string;
  col: number;
  tree: [number, number];
  /** [start, end] of the eval-phase fade, when this node has been consumed by its parent */
  dimAt?: [number, number];
};

const TOKENS: TokenDef[] = [
  { text: 'let', kind: 'kw', name: 'LET', col: 0, tree: [352, 52] },
  { text: 'x', kind: 'id', name: 'IDENTIFIER', col: 4, tree: [230, 170] },
  { text: '=', kind: 'op', name: 'EQUAL', col: 6, tree: [440, 52] },
  { text: '2', kind: 'num', name: 'NUMBER', col: 8, tree: [450, 288], dimAt: [0.535, 0.56] },
  { text: '+', kind: 'op', name: 'PLUS', col: 10, tree: [550, 170], dimAt: [0.585, 0.61] },
  { text: '3', kind: 'num', name: 'NUMBER', col: 12, tree: [600, 400], dimAt: [0.485, 0.51] },
  { text: '*', kind: 'op', name: 'STAR', col: 14, tree: [660, 288], dimAt: [0.535, 0.56] },
  { text: '4', kind: 'num', name: 'NUMBER', col: 16, tree: [720, 400], dimAt: [0.485, 0.51] },
];

// Parent → child edges, by token index. The root is the let/= pair.
const ROOT: [number, number] = [396, 52];
const EDGES: { from: [number, number]; to: number; dimAt?: [number, number] }[] = [
  { from: ROOT, to: 1 },
  { from: ROOT, to: 4, dimAt: [0.585, 0.61] },
  { from: [550, 170], to: 3, dimAt: [0.535, 0.56] },
  { from: [550, 170], to: 6, dimAt: [0.535, 0.56] },
  { from: [660, 288], to: 5, dimAt: [0.485, 0.51] },
  { from: [660, 288], to: 7, dimAt: [0.485, 0.51] },
];

// Timeline (fractions of the pinned scroll)
const T = {
  srcEnd: 0.1,
  lexIn: 0.18,
  lexEnd: 0.3,
  treeIn: 0.4,
  treeFadeOut: [0.64, 0.7] as [number, number],
  vmIn: [0.68, 0.74] as [number, number],
  vmSteps: [0.75, 0.97] as [number, number],
};

const STAGES = [
  {
    name: 'Source',
    file: 'main.c',
    title: 'It starts as text',
    text: 'To the computer, this line is 17 characters in a row. Nothing about it says “variable” or “multiply” yet.',
  },
  {
    name: 'Lexer',
    file: 'lexer.c',
    title: 'The lexer groups characters into tokens',
    text: 'It walks the string one character at a time. Letters become a keyword or an identifier, digits become numbers, symbols become operators. Whitespace is thrown away.',
  },
  {
    name: 'Parser',
    file: 'parser.c',
    title: 'The parser builds a tree',
    text: 'Recursive descent: one function per precedence level. Because term() handles * below expression() handling +, the multiplication ends up deeper in the tree, so it runs first.',
  },
  {
    name: 'Evaluator',
    file: 'eval.c',
    title: 'The evaluator walks the tree',
    text: 'eval() calls itself on each child, then combines the results: 3 * 4 is 12, 2 + 12 is 14. The let node stores the answer in the symbol table.',
  },
  {
    name: 'VM',
    file: 'chunk.h',
    title: 'Explored: bytecode on a stack machine',
    text: 'Real runtimes usually flatten the tree into instructions and run them on a stack. NFA got as far as the opcodes and a constant pool, then I paused it: it adds a lot of complexity for a learning project. This is what it would look like.',
  },
];

const BYTECODE = [
  { off: '0000', op: 'OP_CONSTANT', arg: '2' },
  { off: '0002', op: 'OP_CONSTANT', arg: '3' },
  { off: '0004', op: 'OP_CONSTANT', arg: '4' },
  { off: '0006', op: 'OP_MULTIPLY', arg: '' },
  { off: '0007', op: 'OP_ADD', arg: '' },
  { off: '0008', op: 'OP_RETURN', arg: '' },
];
const STACKS: number[][] = [[2], [2, 3], [2, 3, 4], [2, 12], [14], [14]];

function stageFor(p: number) {
  if (p < 0.14) return 0;
  if (p < 0.35) return 1;
  if (p < 0.47) return 2;
  if (p < 0.68) return 3;
  return 4;
}

function useCharWidth() {
  const [cw, setCw] = useState(FONT_PX * 0.62);
  useLayoutEffect(() => {
    const measure = () => {
      const span = document.createElement('span');
      span.className = 'display';
      span.style.cssText = `position:absolute;visibility:hidden;font-size:${FONT_PX}px;font-weight:500;letter-spacing:0;white-space:pre`;
      span.textContent = '0'.repeat(40);
      document.body.appendChild(span);
      const w = span.getBoundingClientRect().width / 40;
      span.remove();
      if (w > 0) setCw(w);
    };
    measure();
    document.fonts?.ready.then(measure);
  }, []);
  return cw;
}

function Token({ def, index, p, cw }: { def: TokenDef; index: number; p: MotionValue<number>; cw: number }) {
  const srcStart = STAGE_W / 2 - (SOURCE.length * cw) / 2;
  const srcX = srcStart + (def.col + def.text.length / 2) * cw;
  const srcY = 200;

  const slot = 94;
  const lexX = STAGE_W / 2 - (TOKENS.length * slot) / 2 + slot * (index + 0.5);
  const lexY = 190;

  const [tx, ty] = def.tree;
  const x = useKeyframes(p, [0, T.srcEnd, T.lexIn, T.lexEnd, T.treeIn, 1], [srcX, srcX, lexX, lexX, tx, tx]);
  const y = useKeyframes(p, [0, T.srcEnd, T.lexIn, T.lexEnd, T.treeIn, 1], [srcY, srcY, lexY, lexY, ty, ty]);

  const chip = useKeyframes(p, [T.srcEnd, T.lexIn], [0, 1]);
  const color = useTransform(p, [T.srcEnd, T.lexIn], [COLOR.paper, COLOR[def.kind]]);
  const bg = useTransform(chip, (v) => `color-mix(in oklab, ${COLOR[def.kind]} ${Math.round(v * 14)}%, transparent)`);
  const border = useTransform(
    chip,
    (v) => `1px solid color-mix(in oklab, ${COLOR[def.kind]} ${Math.round(v * 45)}%, transparent)`,
  );
  const padX = useKeyframes(chip, [0, 1], [0, 14]);

  const opacity = useKeyframes(
    p,
    def.dimAt
      ? [0, def.dimAt[0], def.dimAt[1], T.treeFadeOut[0], T.treeFadeOut[1]]
      : [0, T.treeFadeOut[0], T.treeFadeOut[1]],
    def.dimAt ? [1, 1, 0.22, 0.22, 0] : [1, 1, 0],
  );

  const labelOpacity = useKeyframes(p, [T.srcEnd + 0.03, T.lexIn + 0.02, T.lexEnd, T.lexEnd + 0.04], [0, 1, 1, 0]);
  const labelY = useKeyframes(p, [T.srcEnd + 0.03, T.lexIn + 0.02], [-6, 0]);

  return (
    <motion.div className="absolute left-0 top-0" style={{ x, y, opacity }}>
      <motion.div
        className="display absolute -translate-x-1/2 -translate-y-1/2 whitespace-pre rounded-lg py-1"
        style={{
          color,
          background: bg,
          border,
          paddingLeft: padX,
          paddingRight: padX,
          fontSize: FONT_PX,
          fontWeight: 500,
          letterSpacing: 0,
          lineHeight: 1.2,
        }}
      >
        {def.text}
      </motion.div>
      <motion.div
        className="code absolute left-0 top-[34px] -translate-x-1/2 whitespace-nowrap text-[10px] text-mute"
        style={{ opacity: labelOpacity, y: labelY }}
      >
        {def.name}
      </motion.div>
    </motion.div>
  );
}

function Edge({ from, to, dimAt, p }: { from: [number, number]; to: [number, number]; dimAt?: [number, number]; p: MotionValue<number> }) {
  const pathLength = useKeyframes(p, [T.lexEnd + 0.04, T.treeIn + 0.02], [0, 1]);
  const a = T.lexEnd + 0.03;
  const b = T.lexEnd + 0.05;
  const opacity = useKeyframes(
    p,
    dimAt ? [a, b, dimAt[0], dimAt[1], T.treeFadeOut[0], T.treeFadeOut[1]] : [a, b, T.treeFadeOut[0], T.treeFadeOut[1]],
    dimAt ? [0, 1, 1, 0.25, 0.25, 0] : [0, 1, 1, 0],
  );
  return (
    <motion.path
      d={`M ${from[0]} ${from[1] + 22} L ${to[0]} ${to[1] - 22}`}
      stroke="#5d6286"
      strokeWidth={1.5}
      fill="none"
      style={{ pathLength, opacity }}
    />
  );
}

function ValueBadge({ at, label, range, dim, p }: { at: [number, number]; label: string; range: [number, number]; dim?: [number, number]; p: MotionValue<number> }) {
  const opacity = useKeyframes(
    p,
    dim
      ? [range[0], range[1], dim[0], dim[1], T.treeFadeOut[0], T.treeFadeOut[1]]
      : [range[0], range[1], T.treeFadeOut[0], T.treeFadeOut[1]],
    dim ? [0, 1, 1, 0.35, 0.35, 0] : [0, 1, 1, 0],
  );
  const scale = useKeyframes(p, [range[0], range[1]], [0.4, 1]);
  return (
    <motion.div className="absolute left-0 top-0" style={{ x: at[0], y: at[1], opacity }}>
      <motion.div
        style={{ scale }}
        className="display absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-num px-3.5 py-1 text-[22px] font-bold text-ink shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] ring-4 ring-num/15"
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

function SymbolTable({ p }: { p: MotionValue<number> }) {
  const opacity = useKeyframes(p, [0.6, 0.63, T.treeFadeOut[0], T.treeFadeOut[1]], [0, 1, 1, 0]);
  const y = useKeyframes(p, [0.6, 0.63], [10, 0]);
  return (
    <motion.div style={{ opacity, y }} className="absolute left-[60px] top-[300px] w-[250px] rounded-xl border border-line bg-ink-2/90 p-4">
      <p className="text-xs text-mute">Symbol table</p>
      <p className="code mt-2 text-lg">
        <span className="t-id">x</span>
        <span className="t-punc"> → </span>
        <span className="t-num">14</span>
      </p>
    </motion.div>
  );
}

function VmPanel({ p }: { p: MotionValue<number> }) {
  const opacity = useKeyframes(p, T.vmIn, [0, 1]);
  const y = useKeyframes(p, T.vmIn, [24, 0]);
  const [step, setStep] = useState(-1);

  useMotionValueEvent(p, 'change', (v) => {
    const [a, b] = T.vmSteps;
    const s = v < a ? -1 : Math.min(BYTECODE.length - 1, Math.floor(((v - a) / (b - a)) * BYTECODE.length));
    setStep((prev) => (prev === s ? prev : s));
  });

  const stack = step >= 0 ? STACKS[step] : [];
  const done = step === BYTECODE.length - 1;

  return (
    <motion.div style={{ opacity, y }} className="pointer-events-none absolute inset-0 flex items-start gap-10 px-6 pt-6">
      <div className="w-[430px] rounded-2xl border border-line bg-ink-2/80 p-5">
        <p className="text-xs text-mute">Bytecode chunk</p>
        <ul className="code mt-3 text-[15px]">
          {BYTECODE.map((ins, i) => (
            <li
              key={ins.off}
              className={`flex items-center gap-4 rounded-md px-2 py-[5px] transition-colors duration-200 ${
                i === step ? 'bg-num/15' : ''
              }`}
            >
              <span className={`w-3 ${i === step ? 'text-num' : 'text-transparent'}`}>▸</span>
              <span className="text-faint">{ins.off}</span>
              <span className={i <= step ? 'text-op' : 'text-mute'}>{ins.op}</span>
              <span className="t-num">{ins.arg}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1">
        <p className="text-xs text-mute">Stack</p>
        <div className="mt-3 flex h-[300px] flex-col-reverse gap-2 rounded-2xl border border-dashed border-line p-3">
          <AnimatePresence mode="popLayout">
            {stack.map((v, i) => (
              <motion.div
                key={`${i}-${v}`}
                layout
                initial={{ opacity: 0, y: -30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 30, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className={`display rounded-lg border px-4 py-2 text-center text-[22px] ${
                  done ? 'border-num bg-num text-ink' : 'border-num/40 bg-num/10 text-num'
                }`}
              >
                {v}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <p className="code mt-3 h-5 text-[13px] text-mute">{done ? 'returned 14' : ''}</p>
      </div>
    </motion.div>
  );
}

export function Pipeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const [stage, setStage] = useState(0);
  const [scale, setScale] = useState(1);
  const cw = useCharWidth();

  useMotionValueEvent(p, 'change', (v) => {
    const s = stageFor(v);
    setStage((prev) => (prev === s ? prev : s));
  });

  useLayoutEffect(() => {
    const el = stageBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / STAGE_W, height / STAGE_H, 1.25));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const railScale = useKeyframes(p, [0, 1], [0, 1]);

  return (
    <section id="pipeline" ref={sectionRef} className="relative h-[620vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-14">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-6 pt-6 md:px-8 md:pb-10 md:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <ScrambleText as="h2" text="How it works" className="display text-[clamp(1.9rem,3.6vw,3.2rem)]" />
            <p className="text-sm text-mute">One line of code, followed through the interpreter</p>
          </div>

          {/* Stage rail: the pipeline really is a sequence, so it gets numbers */}
          <ol className="relative mt-6 grid grid-cols-5 gap-2" aria-label="Interpreter stages">
            <div className="absolute inset-x-0 top-[5px] h-px bg-line" aria-hidden="true" />
            <motion.div
              aria-hidden="true"
              className="absolute left-0 top-[5px] h-px w-full origin-left bg-num"
              style={{ scaleX: railScale }}
            />
            {STAGES.map((s, i) => (
              <li key={s.name} className="relative pt-5">
                <span
                  className={`absolute left-0 top-0 h-[11px] w-[11px] rounded-full border transition-colors duration-300 ${
                    i <= stage ? 'border-num bg-num' : 'border-line bg-ink'
                  }`}
                />
                <span className={`code block truncate text-[10px] transition-colors sm:text-xs ${i === stage ? 'text-paper' : 'text-faint'}`}>
                  <span className="hidden sm:inline">{i + 1}. </span>
                  {s.name}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid flex-1 gap-6 md:mt-10 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:gap-12">
            <div className="relative grid min-h-[150px] md:min-h-0 md:content-center" aria-live="polite">
              {STAGES.map((s, i) => {
                const on = i === stage;
                return (
                  <div
                    key={s.name}
                    aria-hidden={!on}
                    className="[grid-area:1/1] transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                      opacity: on ? 1 : 0,
                      transform: `translateY(${on ? 0 : i < stage ? -12 : 12}px)`,
                      filter: on ? 'none' : 'blur(4px)',
                      transitionDelay: on ? '120ms' : '0ms',
                    }}
                  >
                    <p className="code text-xs text-num">{s.file}</p>
                    <h3 className="mt-3 text-[clamp(1.25rem,2vw,1.75rem)] font-semibold leading-tight text-paper">
                      {s.title}
                    </h3>
                    <p className="mt-4 max-w-[44ch] leading-relaxed text-mute">{s.text}</p>
                  </div>
                );
              })}
            </div>

            <div ref={stageBoxRef} className="relative min-h-[240px] flex-1">
              <div
                className="absolute left-1/2 top-1/2"
                style={{
                  width: STAGE_W,
                  height: STAGE_H,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                }}
                aria-hidden="true"
              >
                <svg className="absolute inset-0" width={STAGE_W} height={STAGE_H}>
                  {EDGES.map((e, i) => (
                    <Edge key={i} from={e.from} to={TOKENS[e.to].tree} dimAt={e.dimAt} p={p} />
                  ))}
                </svg>
                {TOKENS.map((t, i) => (
                  <Token key={i} def={t} index={i} p={p} cw={cw} />
                ))}
                <ValueBadge at={TOKENS[6].tree} label="12" range={[0.49, 0.52]} dim={[0.54, 0.56]} p={p} />
                <ValueBadge at={TOKENS[4].tree} label="14" range={[0.54, 0.57]} dim={[0.59, 0.61]} p={p} />
                <SymbolTable p={p} />
                <VmPanel p={p} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

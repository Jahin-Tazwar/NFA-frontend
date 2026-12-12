import { useRef } from 'react';
import { useTransform, type MotionValue } from 'motion/react';

/** Piecewise-linear interpolation, clamped at both ends. */
export function interp(v: number, input: number[], output: number[]) {
  if (v <= input[0]) return output[0];
  for (let i = 1; i < input.length; i++) {
    if (v <= input[i]) {
      const t = (v - input[i - 1]) / (input[i] - input[i - 1] || 1);
      return output[i - 1] + (output[i] - output[i - 1]) * t;
    }
  }
  return output[output.length - 1];
}

/**
 * Scroll-driven numeric keyframes. Uses a function transform on purpose: motion's
 * array form of useTransform can hand opacity off to an accelerated scroll timeline,
 * which in this setup (Lenis + sticky sections) left values frozen.
 * The ranges live in a ref so values that change after layout (measured widths) are used.
 */
export function useKeyframes(p: MotionValue<number>, input: number[], output: number[]) {
  const ranges = useRef({ input, output });
  ranges.current = { input, output };
  return useTransform(p, (v) => interp(v, ranges.current.input, ranges.current.output));
}

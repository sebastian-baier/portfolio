import type { CSSProperties } from 'react';

type StepProps = { className: string; style: CSSProperties };

type Options = { delay?: number; draw?: number };

/** Visible from step `from` up to and including step `until`. See story.css. */
export function show(from: number, until = 99, delay = 0, extra = ''): StepProps {
  return {
    className: extra ? `s ${extra}` : 's',
    style: {
      '--from': from,
      '--until': until,
      '--delay': `${delay}ms`,
      '--draw': '0.9s',
    } as CSSProperties,
  };
}

/** A line that draws itself at step `from`. The element needs `pathLength={1}`. */
export function draw(from: number, until = 99, { delay = 0, draw = 900 }: Options = {}) {
  const props = show(from, until, delay, 's-draw');
  return { ...props, style: { ...props.style, '--draw': `${draw}ms` } as CSSProperties };
}

/** A shape that grows into place at step `from`. */
export function pop(from: number, delay = 0): StepProps {
  return show(from, 99, delay, 's-pop');
}

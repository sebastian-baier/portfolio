import type { CSSProperties, ReactNode } from 'react';
import { show } from './show';

/** Where feet stand in the 480x480 drawing. */
export const GROUND = 392;

type Arms = 'rest' | 'up' | 'forward' | 'wave' | 'crossed';

const ARMS: Record<Arms, string> = {
  rest: 'M0 -80L-18 -52M0 -80L18 -52',
  up: 'M0 -80L-32 -112M0 -80L32 -112',
  forward: 'M0 -80L24 -62M0 -78L20 -54',
  wave: 'M0 -80L-18 -52M0 -80L34 -96',
  crossed: 'M0 -82L-17 -66L12 -60M0 -82L17 -66L-12 -60',
};

/** A stick figure with its feet at 0,0. */
type Mood = 'happy' | 'unsure';

const MOUTHS: Record<Mood, string> = {
  happy: 'M-7 -101Q0 -92 7 -101',
  unsure: 'M-6 -96H6',
};

type FigureProps = { tone: string; arms?: Arms; mood?: Mood };

function Figure({ tone, arms, mood }: FigureProps) {
  return (
    <g fill="none" stroke={tone} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="0" cy="-104" r="15" fill="var(--box)" />
      <path d="M0 -89V-42M0 -42L-15 0M0 -42L15 0" />
      {arms && <path d={ARMS[arms]} />}
      {mood && <path d={MOUTHS[mood]} strokeWidth="2.5" />}
      {mood && <path d="M-5 -107v1M5 -107v1" strokeWidth="3.5" />}
    </g>
  );
}

const Hair = () => (
  <path d="M-14 -110Q-8 -126 8 -121Q15 -117 14 -108Q0 -116 -14 -110Z" fill="var(--navy)" />
);

type PersonProps = {
  x: number;
  y?: number;
  scale?: number;
  tone: string;
  arms?: Arms;
  me?: boolean;
  mood?: Mood;
};

export function Person(props: PersonProps) {
  const { x, y = GROUND, scale = 1, tone, arms = 'rest', me, mood } = props;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Figure tone={tone} arms={arms} mood={me ? 'happy' : mood} />
      {me && <Hair />}
    </g>
  );
}

type Place = { x: number; y?: number; scale?: number };
type Pose = { arms: Arms; from: number; until: number };

/** story.css moves the figure for up to eight steps. */
const STEPS = 8;

/**
 * The same figure in every story. `path` has one place per step; story.css moves the
 * figure there. After the last place it stays where it is.
 */
export function Me({ path, poses }: { path: Place[]; poses: Pose[] }) {
  const last = path.at(-1) ?? { x: 0 };
  const padded = Array.from({ length: STEPS }, (_, i) => path[i] ?? last);
  const places = Object.fromEntries(
    padded.flatMap(({ x, y = GROUND, scale = 1 }, i) => [
      [`--x${i + 1}`, `${x}px`],
      [`--y${i + 1}`, `${y}px`],
      [`--s${i + 1}`, scale],
    ]),
  ) as CSSProperties;

  return (
    <g className="me" style={places}>
      <g className="me-walk">
        <Figure tone="var(--navy)" mood="happy" />
        <Hair />
        {poses.map(({ arms, from, until }) => (
          <path
            key={`${arms}-${from}`}
            {...show(from, until)}
            d={ARMS[arms]}
            fill="none"
            stroke="var(--navy)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  );
}

/** The AI agent. */
export function Robot({ x, y = GROUND, scale = 1 }: { x: number; y?: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="var(--bg)"
      stroke="var(--coral-strong)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 -98V-84M-12 -18V0M12 -18V0M-24 -46L-36 -32M24 -46L36 -32" />
      <circle cx="0" cy="-102" r="4" fill="var(--coral)" />
      <rect x="-22" y="-84" width="44" height="32" rx="8" />
      <rect x="-24" y="-50" width="48" height="32" rx="6" fill="var(--coral)" />
      <path d="M-9 -70V-66M9 -70V-66" />
    </g>
  );
}

export function Ground() {
  return (
    <path d={`M24 ${GROUND}H456`} stroke="var(--idle)" strokeWidth="3" strokeLinecap="round" />
  );
}

type BubbleProps = { x: number; y: number; width: number; height: number; tail: string };

export function Bubble({ x, y, width, height, tail }: BubbleProps) {
  return (
    <g fill="var(--bg)" stroke="var(--navy)" strokeWidth="2" strokeLinejoin="round">
      <path d={tail} />
      <rect x={x} y={y} width={width} height={height} rx="16" />
      <path d={tail} stroke="none" />
    </g>
  );
}

export function Bulb({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke="var(--coral-strong)"
      strokeLinecap="round"
    >
      <path
        d="M-9 18C-9 8 -20 2 -20 -12A20 20 0 0 1 20 -12C20 2 9 8 9 18Z"
        fill="var(--coral)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M-8 25H8M-5 31H5" strokeWidth="3" />
    </g>
  );
}

type WindowProps = { x: number; y: number; opacity?: number; scale?: number };

/** A browser window: something we built. */
export function Window({ x, y, opacity = 1, scale = 1 }: WindowProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect
        width="96"
        height="66"
        rx="7"
        fill="var(--bg)"
        stroke="var(--coral-strong)"
        strokeWidth="2"
      />
      <path d="M0 16H96" stroke="var(--coral-strong)" strokeWidth="2" />
      <path d="M12 31H60M12 43H78M12 54H44" stroke="var(--coral)" strokeWidth="4" />
    </g>
  );
}

export function Laptop({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 14} ${y}h28M${x - 9} ${y - 3}l-3 -16h24l-3 16z`}
      fill="var(--bg)"
      stroke="var(--navy)"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  );
}

/** A table, standing on the ground. */
export function Table({ x, width = 90 }: { x: number; width?: number }) {
  return (
    <path
      d={`M${x} 344h${width}M${x + 10} 344V${GROUND}M${x + width - 10} 344V${GROUND}`}
      stroke="var(--muted)"
      strokeWidth="4"
      strokeLinecap="round"
    />
  );
}

/** One line below the scene, always in the same place. */
export function Caption(props: { from: number; until: number; children: ReactNode }) {
  const { from, until, children } = props;
  return (
    <text {...show(from, until)} className="s story-text" x="240" y="452" textAnchor="middle">
      {children}
    </text>
  );
}

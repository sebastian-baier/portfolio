import { Bubble, Caption, Ground, Me, Person, Robot } from '../cartoon';
import { draw, pop, show } from '../show';

/** An even grid of machines, drawn as a pattern. It does not stand for a count. */
const COLUMNS = 8;
const ROWS = 3;
const SIZE = 32;
const STEP = 44;
const X0 = 70;
const Y0 = 98;

const tiles = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({
  x: X0 + (i % COLUMNS) * STEP,
  y: Y0 + Math.floor(i / COLUMNS) * STEP,
}));

/** The machine with an error. */
const fault = { x: X0 + 6 * STEP, y: Y0 + STEP };

export function MaintenanceVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Cartoon: a screen shows a grid of machines. One has an error, which is connected to its service request. A robot suggests a next step to a colleague."
    >
      <Ground />

      {/* The dashboard */}
      <path d="M240 244V268M206 268H274" stroke="var(--navy)" strokeWidth="5" />
      <rect
        x="50"
        y="78"
        width="380"
        height="166"
        rx="12"
        fill="var(--bg)"
        stroke="var(--navy)"
        strokeWidth="4"
      />
      {tiles.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={SIZE} height={SIZE} rx="6" fill="var(--idle)" />
      ))}

      {/* 2: an error */}
      <g {...pop(2)}>
        <rect
          x={fault.x}
          y={fault.y}
          width={SIZE}
          height={SIZE}
          rx="6"
          fill="var(--coral)"
          stroke="var(--coral-strong)"
          strokeWidth="3"
        />
        <path
          d={`M${fault.x + 16} ${fault.y + 7}v10M${fault.x + 16} ${fault.y + 24}v1`}
          stroke="var(--text)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* A colleague at the line */}
      <g {...show(1, 1)}>
        <Person x={412} tone="var(--muted)" scale={0.9} arms="rest" />
      </g>
      <g {...show(2, 2)}>
        <Person x={412} tone="var(--muted)" scale={0.9} arms="up" />
      </g>
      <g {...show(3, 3)}>
        <Person x={412} tone="var(--muted)" scale={0.9} arms="rest" />
      </g>
      <g {...show(4)}>
        <Person x={412} tone="var(--coral-strong)" scale={0.9} arms="rest" />
      </g>

      {/* 3: the service request */}
      <path
        {...draw(3, 99, { draw: 700 })}
        d={`M${fault.x + 16} ${fault.y + SIZE}V290`}
        pathLength={1}
        stroke="var(--coral-strong)"
        strokeWidth="3"
      />
      <g {...show(3, 99, 600)}>
        <path
          d="M328 290h44v54h-44z"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M337 305h26M337 317h26M337 329h15" stroke="var(--coral)" strokeWidth="4" />
      </g>

      {/* 4: a suggestion */}
      <g {...show(4, 99, 200)}>
        <Robot x={252} scale={0.86} />
      </g>
      <g {...show(4, 99, 800)}>
        <Bubble x={106} y={272} width={118} height={46} tail="M206 300L232 322L218 296Z" />
        <text className="story-text" x="165" y="302" textAnchor="middle">
          try this
        </text>
      </g>

      <Me
        path={[{ x: 84 }, { x: 84 }, { x: 84 }, { x: 60, scale: 0.94 }, { x: 60, scale: 0.94 }]}
        poses={[
          { arms: 'wave', from: 1, until: 1 },
          { arms: 'rest', from: 2, until: 4 },
          { arms: 'wave', from: 5, until: 99 },
        ]}
      />

      <Caption from={1} until={1}>
        every machine on one screen
      </Caption>
      <Caption from={2} until={2}>
        a machine has an error
      </Caption>
      <Caption from={3} until={3}>
        connected to the service request
      </Caption>
      <Caption from={4} until={4}>
        a language model suggests a step
      </Caption>
      <Caption from={5} until={99}>
        runs as an internal application
      </Caption>
      <text {...show(5, 99, 500)} className="s story-figure" x="24" y="52">
        error → next step
      </text>
    </svg>
  );
}

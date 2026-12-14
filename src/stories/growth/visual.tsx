import { Bubble, Bulb, Caption, Ground, GROUND, Me, Person, Table, Window } from '../cartoon';
import { draw, show } from '../show';

const C = 240;

/** Evenly spaced around the centre, so nobody reads them as a count. */
const rays = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * 2 * Math.PI;
  const at = (r: number) => ({
    x: Math.round((C + Math.cos(angle) * r) * 10) / 10,
    y: Math.round((C + Math.sin(angle) * r) * 10) / 10,
  });
  return { from: at(64), to: at(98) };
});

/** The open arc fades out, so it shows "under way" without showing a share. */
const openEnd = {
  x: Math.round((C + Math.cos(Math.PI / 3) * 196) * 10) / 10,
  y: Math.round((C + Math.sin(Math.PI / 3) * 196) * 10) / 10,
};

/** A plant. Drawn as a fading row, so nobody counts them. */
function Plant({ x, opacity }: { x: number; opacity: number }) {
  return (
    <path
      d={`M${x} ${GROUND}V316l26 -18v18l26 -18v18l26 -18V${GROUND}z`}
      fill="var(--bg)"
      stroke="var(--coral-strong)"
      strokeWidth="3"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

/** The weekly round: turns once with every step. */
function Loop() {
  return (
    <g className="growth-loop">
      <path
        d="M0 -48A48 48 0 1 1 -48 0"
        fill="none"
        stroke="var(--navy)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M-59 2l11 -17l11 17z" fill="var(--navy)" />
    </g>
  );
}

export function GrowthVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Cartoon and growth rings. One person builds a tool with HR, meets them every week and shows it to other plants. The tool fills the ring of the whole business unit, and an outer ring shows the rollout to further business units under way."
    >
      <defs>
        <linearGradient id="growth-open" x1="0.5" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="var(--coral)" />
          <stop offset="100%" stopColor="var(--coral)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g {...show(1, 3)}>
        <Ground />
      </g>

      {/* 1 and 2: HR */}
      <g {...show(1, 1)}>
        <Person x={352} tone="var(--coral-strong)" mood="unsure" />
      </g>
      <g {...show(2, 2)}>
        <Person x={352} tone="var(--coral-strong)" mood="happy" arms="wave" />
      </g>
      <g {...show(1, 2)}>
        <text className="story-text" x="352" y="262" textAnchor="middle">
          HR
        </text>
      </g>
      <g {...show(1, 1, 300)}>
        <Bubble x={256} y={92} width={150} height={118} tail="M330 206L346 238L366 206Z" />
        <path
          d="M290 180V152M314 180V128M338 180V146"
          stroke="var(--idle)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <text className="story-figure" x="376" y="172" textAnchor="middle">
          ?
        </text>
      </g>
      <g {...show(1, 1, 700)}>
        <Window x={84} y={176} scale={1.1} />
      </g>
      <g {...show(2, 2, 200)}>
        <Table x={196} />
        <Window x={208} y={292} scale={0.66} />
      </g>
      <g {...show(2, 2, 900)}>
        <Bulb x={240} y={146} scale={0.62} />
      </g>
      <g {...show(2, 2, 400)}>
        <g transform="translate(240 150)">
          <Loop />
        </g>
      </g>

      {/* 3: other plants */}
      <g {...show(3, 3, 700)}>
        <Plant x={372} opacity={0.3} />
        <Plant x={314} opacity={0.6} />
        <Plant x={256} opacity={1} />
      </g>
      <g {...show(3, 3, 200)}>
        <Window x={124} y={196} />
      </g>
      <path
        {...draw(3, 3, { delay: 1000, draw: 700 })}
        d="M224 229Q300 214 320 278"
        pathLength={1}
        fill="none"
        stroke="var(--navy)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* 4 and 5: the rings, with the same person in the middle */}
      <g className="growth-zoom">
        <g {...show(5)}>
          <circle
            cx={C}
            cy={C}
            r="196"
            fill="none"
            stroke="var(--idle)"
            strokeWidth="3"
            strokeDasharray="5 9"
          />
          <path
            d={`M${C} ${C - 196}A196 196 0 0 1 ${openEnd.x} ${openEnd.y}`}
            fill="none"
            stroke="url(#growth-open)"
            strokeWidth="22"
          />
        </g>
        <circle
          {...show(4)}
          cx={C}
          cy={C}
          r="122"
          fill="none"
          stroke="var(--rule)"
          strokeWidth="34"
        />
        <circle
          {...draw(4, 99, { delay: 500, draw: 1600 })}
          cx={C}
          cy={C}
          r="122"
          pathLength={1}
          fill="none"
          stroke="var(--coral)"
          strokeWidth="34"
          transform={`rotate(-90 ${C} ${C})`}
        />
        <circle
          {...show(4, 99, 1900)}
          cx={C}
          cy={C}
          r="139"
          fill="none"
          stroke="var(--coral-strong)"
          strokeWidth="2"
        />
        {rays.map(({ from, to }, i) => (
          <line
            key={`${to.x}-${to.y}`}
            {...draw(4, 99, { delay: i * 12 })}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            pathLength={1}
            stroke="var(--coral-strong)"
            strokeWidth="2"
          />
        ))}
        <g {...show(4)} transform={`translate(${C} ${C})`}>
          <Loop />
        </g>
      </g>

      <Me
        path={[
          { x: 140 },
          { x: 140 },
          { x: 84 },
          { x: 240, y: 269, scale: 0.5 },
          { x: 240, y: 283, scale: 0.36 },
        ]}
        poses={[
          { arms: 'rest', from: 1, until: 1 },
          { arms: 'forward', from: 2, until: 2 },
          { arms: 'wave', from: 3, until: 3 },
          { arms: 'up', from: 4, until: 99 },
        ]}
      />

      <Caption from={1} until={1}>
        one site, one tool
      </Caption>
      <Caption from={2} until={2}>
        every week with HR
      </Caption>
      <Caption from={3} until={3}>
        demos and a network across plants
      </Caption>
      <Caption from={4} until={4}>
        the whole business unit
      </Caption>
      <Caption from={5} until={99}>
        further business units, rollout under way
      </Caption>
      <text {...show(5, 99, 900)} className="s story-figure" x="24" y="52">
        1 → business unit
      </text>
    </svg>
  );
}

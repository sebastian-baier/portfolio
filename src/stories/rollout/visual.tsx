import { Bubble, Bulb, Caption, Ground, Me, Person, Window } from '../cartoon';
import { arc, type Point } from '../geo/project';
import { draw, pop, show } from '../show';

/**
 * A schematic, not a map: ten sites around one centre. The positions carry no
 * geography on purpose.
 */
const hub: Point = [240, 232];
const sites: Point[] = [
  [316, 186],
  [232, 96],
  [126, 128],
  [352, 112],
  [402, 236],
  [330, 330],
  [222, 372],
  [112, 334],
  [80, 224],
];

const ordered = sites
  .map((point) => ({ point, distance: Math.hypot(point[0] - hub[0], point[1] - hub[1]) }))
  .sort((a, b) => a.distance - b.distance);

/** The trainers. The row fades out, so nobody counts them. Only some resist. */
const trainers = [1, 0.8, 0.6, 0.38, 0.18].map((opacity, i) => ({ opacity, x: 262 + i * 46 }));

const BAR = { x: 90, y: 448, width: 300, height: 12 };

/** A course as a road with a flag. Both roads use the same scale. */
function Road({ y, months, label, from }: RoadProps) {
  const end = 150 + months * 15;
  return (
    <>
      <text {...show(from, from, 200)} className="s story-text" x="150" y={y - 18}>
        {label}
      </text>
      <path
        {...draw(from, from, { delay: 500, draw: 1200 })}
        d={`M150 ${y}H${end}`}
        pathLength={1}
        stroke="var(--navy)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        {...show(from, from, 1500)}
        d={`M${end} ${y}v-34l22 9l-22 9`}
        fill="var(--coral)"
        stroke="var(--coral-strong)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </>
  );
}

type RoadProps = { y: number; months: number; label: string; from: number };

export function RolloutVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Cartoon and diagram. One person shows a learning platform to sceptical trainers, wins them over with examples and builds courses. In the end the platform connects 10 sites. A bar past its halfway mark shows that more than half of the sites use the curricula."
    >
      <defs>
        <linearGradient id="rollout-bar">
          <stop offset="55%" stopColor="var(--coral)" />
          <stop offset="85%" stopColor="var(--coral)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g {...show(1, 4)}>
        <Ground />
      </g>

      {/* 1 to 3: the platform and the trainers */}
      <g {...show(1, 3, 300)}>
        <Window x={40} y={146} scale={1.5} />
      </g>
      {trainers.map(({ x, opacity }, i) => (
        <g key={x} opacity={opacity}>
          <g {...show(1, 1, 300 + i * 90)}>
            <Person x={x} scale={0.8} tone="var(--muted)" arms="rest" />
          </g>
          <g {...show(2, 2, i * 60)}>
            <Person x={x} scale={0.8} tone="var(--muted)" arms={i % 2 === 0 ? 'crossed' : 'rest'} />
          </g>
          <g {...show(3, 3, 500 + i * 160)}>
            <Person
              x={x}
              scale={0.8}
              tone="var(--coral-strong)"
              arms={i % 2 === 0 ? 'rest' : 'up'}
            />
          </g>
        </g>
      ))}
      <g {...show(2, 2, 500)}>
        <Bubble x={250} y={132} width={172} height={110} tail="M284 238L272 272L318 238Z" />
        <g fill="var(--bg)" stroke="var(--muted)" strokeWidth="3" strokeLinejoin="round">
          <path d="M288 160h46v58h-46zM296 152h46v58h-46z" />
          <path d="M306 168h26M306 180h26M306 192h16" strokeLinecap="round" />
        </g>
        <path
          d="M364 212C356 202 350 196 350 186a11 11 0 0 1 20 -6a11 11 0 0 1 20 6c0 10 -14 22 -20 28z"
          fill="var(--idle)"
        />
      </g>
      <g {...show(3, 3, 1000)}>
        <Bulb x={262} y={252} scale={0.8} />
      </g>
      <g {...show(3, 3, 1300)}>
        <Bulb x={308} y={252} scale={0.8} />
      </g>
      <g opacity="0.6">
        <g {...show(3, 3, 1600)}>
          <Bulb x={354} y={252} scale={0.8} />
        </g>
      </g>

      {/* 4: the courses */}
      <Road y={150} months={12} label="IT: 1 year" from={4} />
      <Road y={250} months={18} label="Mechatronics: 18 months" from={4} />

      {/* 5: ten sites */}
      {ordered.map(({ point, distance }) => (
        <path
          key={`line-${point}`}
          {...draw(5, 99, { delay: 300 + distance * 3, draw: 800 })}
          d={arc(hub, point, 0.18)}
          pathLength={1}
          fill="none"
          stroke="var(--navy)"
          strokeWidth="2"
        />
      ))}
      {ordered.map(({ point: [cx, cy], distance }) => (
        <circle
          key={`site-${cx}-${cy}`}
          {...pop(5, 600 + distance * 3)}
          data-site=""
          cx={cx}
          cy={cy}
          r="10"
          fill="var(--coral)"
          stroke="var(--coral-strong)"
          strokeWidth="2"
        />
      ))}
      <circle
        {...show(5)}
        data-site=""
        cx={hub[0]}
        cy={hub[1]}
        r="38"
        fill="var(--bg)"
        stroke="var(--navy)"
        strokeWidth="3"
      />

      <g {...show(4)} className="s story-detail">
        <text x={BAR.x} y={BAR.y - 12} className="story-text">
          More than half use my curricula
        </text>
        <rect {...BAR} rx="6" fill="var(--rule)" />
        <rect {...BAR} rx="6" fill="url(#rollout-bar)" />
        <line
          x1={BAR.x + BAR.width / 2}
          x2={BAR.x + BAR.width / 2}
          y1={BAR.y - 4}
          y2={BAR.y + BAR.height + 4}
          stroke="var(--navy)"
          strokeWidth="2"
        />
      </g>

      <Me
        path={[{ x: 112 }, { x: 112 }, { x: 190 }, { x: 84 }, { x: 240, y: 261, scale: 0.48 }]}
        poses={[
          { arms: 'wave', from: 1, until: 1 },
          { arms: 'rest', from: 2, until: 2 },
          { arms: 'wave', from: 3, until: 4 },
          { arms: 'rest', from: 5, until: 99 },
        ]}
      />

      <Caption from={1} until={1}>
        a new learning platform
      </Caption>
      <Caption from={2} until={2}>
        some want to keep the old system
      </Caption>
      <Caption from={3} until={3}>
        examples and conversations
      </Caption>
      <text {...show(5, 99, 1100)} className="s story-figure" x="24" y="52">
        10 sites
      </text>
    </svg>
  );
}

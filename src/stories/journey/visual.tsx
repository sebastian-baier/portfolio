import {
  Bubble,
  Bulb,
  Caption,
  Ground,
  GROUND,
  Laptop,
  Me,
  Person,
  Table,
  Window,
} from '../cartoon';
import { draw, show } from '../show';

const rays = [0, 45, 90, 135, 180].map((angle) => {
  const at = (r: number) => {
    const radians = ((angle + 180) * Math.PI) / 180;
    return `${Math.round(Math.cos(radians) * r)} ${Math.round(Math.sin(radians) * r - 10)}`;
  };
  return `M${at(32)}L${at(46)}`;
});

const five = [0, 1, 2, 3, 4];

export function JourneyVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Stick figure cartoon: one person has an idea, teaches a group, builds one template for every web application, programs with the group, talks to HR about a tool, and ends up with a team."
    >
      <Ground />

      {/* 2: the idea */}
      <g {...show(2, 2, 0, 's-pop')}>
        <Bulb x={240} y={168} />
      </g>
      <g transform="translate(240 168)">
        {rays.map((d, i) => (
          <path
            key={d}
            {...draw(2, 2, { delay: 250 + i * 60, draw: 400 })}
            d={d}
            pathLength={1}
            stroke="var(--coral-strong)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* 3: said out loud */}
      <g {...show(3, 3, 500)}>
        <Bubble x={150} y={70} width={306} height={124} tail="M176 190L146 236L214 190Z" />
        {['Let’s get our new recruits', 'fit in development,', 'like pros!'].map((line, i) => (
          <text
            key={line}
            {...show(3, 3, 800 + i * 350)}
            className="s story-text"
            x="303"
            y={110 + i * 30}
            textAnchor="middle"
          >
            {line}
          </text>
        ))}
      </g>

      {/* 4: teaching */}
      <g {...show(4, 4, 200)}>
        <rect
          x="30"
          y="120"
          width="170"
          height="116"
          rx="8"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="3"
        />
        <path d="M60 236L46 300M170 236L184 300" stroke="var(--navy)" strokeWidth="3" />
        <text className="story-text" x="115" y="166" textAnchor="middle">
          {'</>'}
        </text>
      </g>
      <path
        {...draw(4, 4, { delay: 700, draw: 900 })}
        d="M54 190H176M54 212H140"
        pathLength={1}
        stroke="var(--coral)"
        strokeWidth="4"
        fill="none"
      />
      {[0, 1].flatMap((row) =>
        five.map((i) => (
          <g key={`learn-${row}-${i}`} {...show(4, 4, 300 + (row * 5 + i) * 70)}>
            <g className={row === 0 && i === 3 ? 'jo-hand' : undefined}>
              <Person
                x={288 + i * 37 + row * 12}
                y={row === 0 ? GROUND - 48 : GROUND}
                scale={0.52}
                tone="var(--muted)"
                arms={row === 0 && i === 3 ? 'wave' : 'rest'}
              />
            </g>
          </g>
        )),
      )}

      {/* 5: one template for every application */}
      <g {...show(5, 5, 300)}>
        <rect x="152" y="196" width="104" height="76" rx="8" fill="var(--navy)" />
        <text
          className="story-text jo-small"
          x="204"
          y="241"
          textAnchor="middle"
          style={{ fill: 'var(--bg)' }}
        >
          template
        </text>
      </g>
      <path
        {...draw(5, 5, { delay: 700, draw: 700 })}
        d="M256 234H318"
        pathLength={1}
        stroke="var(--navy)"
        strokeWidth="3"
        fill="none"
      />
      <text
        {...show(5, 5, 900)}
        className="s story-text jo-small"
        x="294"
        y="222"
        textAnchor="middle"
      >
        CI/CD
      </text>
      <g {...show(5, 5, 1300)}>
        <Window x={364} y={150} opacity={0.35} />
        <Window x={348} y={176} opacity={0.65} />
        <Window x={332} y={202} />
      </g>

      {/* 6: programming together, with a project board */}
      <g {...show(6, 6, 200)}>
        <rect
          x="170"
          y="50"
          width="270"
          height="132"
          rx="8"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="3"
        />
        <path d="M260 50V182M350 50V182" stroke="var(--rule)" strokeWidth="3" />
        {['To do', 'Doing', 'Done'].map((label, i) => (
          <text
            key={label}
            className="story-text jo-small"
            x={215 + i * 90}
            y="78"
            textAnchor="middle"
          >
            {label}
          </text>
        ))}
        <g fill="var(--coral)">
          <rect x="184" y="132" width="62" height="26" rx="5" fill="var(--idle)" />
          <rect x="364" y="94" width="62" height="26" rx="5" />
          <rect className="jo-card" x="184" y="94" width="62" height="26" rx="5" />
        </g>
      </g>
      {[0, 1].flatMap((row) =>
        five.map((i) => {
          const x = 168 + i * 62 + row * 14;
          const y = row === 0 ? GROUND - 84 : GROUND;
          return (
            <g key={`code-${row}-${i}`} {...show(6, 6, 300 + (row * 5 + i) * 60)}>
              <Person x={x} y={y} scale={0.52} tone="var(--coral-strong)" arms="forward" />
              <Laptop x={x + 18} y={y - 24} />
            </g>
          );
        }),
      )}

      {/* 7: a tool idea, with HR */}
      <g {...show(7, 7, 300)}>
        <Person x={352} tone="var(--coral-strong)" mood="happy" />
        <text className="story-text" x="352" y="262" textAnchor="middle">
          HR
        </text>
        <Table x={206} />
      </g>
      <g {...show(7, 7, 800)}>
        <Bubble x={62} y={86} width={150} height={116} tail="M112 198L132 246L152 198Z" />
        <Bulb x={108} y={138} />
        <path
          d="M148 172V146M166 172V128M184 172V112"
          stroke="var(--navy)"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>

      {/* 8: the team */}
      <g {...show(8, 99, 500)}>
        <Window x={118} y={104} opacity={0.5} />
        <Window x={266} y={104} opacity={0.5} />
        <Window x={192} y={90} />
      </g>
      {/* A second row behind: the team has over 15 people. */}
      {[50, 110, 170, 310, 370, 430].map((x, i) => (
        <g key={`back-${x}`} {...show(8, 99, 800 + i * 60)}>
          <g className="jo-cheer" opacity={0.55}>
            <Person x={x} y={GROUND - 24} scale={0.48} tone="var(--coral-strong)" arms="up" />
          </g>
        </g>
      ))}
      {five.flatMap((i) =>
        [30 + i * 40, 290 + i * 40].map((x, side) => (
          <g key={`team-${x}`} {...show(8, 99, 200 + (side * 5 + i) * 60)}>
            <g className="jo-cheer">
              <Person x={x} scale={0.6} tone="var(--coral-strong)" arms="up" />
            </g>
          </g>
        )),
      )}

      <Me
        path={[
          { x: 240, scale: 1.3 },
          { x: 240, scale: 1.3 },
          { x: 120, scale: 1.2 },
          { x: 222 },
          { x: 84, scale: 1.15 },
          { x: 84, scale: 1.15 },
          { x: 138 },
          { x: 240, scale: 1.15 },
        ]}
        poses={[
          { arms: 'rest', from: 1, until: 1 },
          { arms: 'wave', from: 2, until: 5 },
          { arms: 'forward', from: 6, until: 6 },
          { arms: 'wave', from: 7, until: 7 },
          { arms: 'up', from: 8, until: 99 },
        ]}
      />

      <Caption from={1} until={1}>
        it started with me
      </Caption>
      <Caption from={2} until={2}>
        an idea
      </Caption>
      <Caption from={4} until={4}>
        teaching
      </Caption>
      <Caption from={5} until={5}>
        one template for every web app
      </Caption>
      <Caption from={6} until={6}>
        programming together
      </Caption>
      <Caption from={7} until={7}>
        a tool that could help us
      </Caption>
      <Caption from={8} until={99}>
        the web development unit
      </Caption>
      <text {...show(8, 99, 900)} className="s story-figure" x="24" y="52">
        1 idea → a team
      </text>
    </svg>
  );
}

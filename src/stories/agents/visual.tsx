import { Bubble, Caption, Ground, GROUND, Me, Person, Robot, Table } from '../cartoon';
import { draw, show } from '../show';

type PixelProps = { x: number; y: number; size: number; rows: string[]; fill: string };

/** Pixel art from rows of text: X is a pixel. */
function Pixels({ x, y, size, rows, fill }: PixelProps) {
  const d = rows
    .flatMap((row, r) =>
      [...row].map((cell, c) =>
        cell === 'X' ? `M${x + c * size} ${y + r * size}h${size}v${size}h${-size}z` : '',
      ),
    )
    .join('');
  return <path d={d} fill={fill} />;
}

const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

/** Five images whose scores are known. */
const references = [
  ['.X.', 'XXX', '.X.'],
  ['XXX', 'X.X', 'XXX'],
  ['X..', 'XX.', 'XXX'],
  ['.X.', 'X.X', '.X.'],
  ['XX.', 'XX.', '..X'],
];

/** Twenty variants of one symbol, on one screen. */
const variants = Array.from({ length: 20 }, (_, i) => ({
  x: 236 + (i % 5) * 42,
  y: 196 + Math.floor(i / 5) * 26,
  r: 5 + ((i * 7) % 6),
}));

/** The four reviewers of the kanji stories. The learner is twelve, so smaller. */
const reviewers = [
  { x: 230, scale: 0.86 },
  { x: 284, scale: 0.86 },
  { x: 334, scale: 0.64 },
  { x: 386, scale: 0.86 },
];

export function AgentsVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Cartoon. One person measures the rules every agent reads at the start: they shrink from 216 KB to 27 KB. A robot checks the word バス against a dictionary and finds a bus, not a fish. Six icons made without looking all fail, then twenty versions of one icon on one screen. Two robots give the same image 7.8 and 5.5, then three robots score it together with five images whose scores are known. One writer robot and four reviewers. Label: 2,312 stories."
    >
      <g {...show(1, 99)}>
        <Ground />
      </g>

      {/* 1: what every session loads */}
      <g {...show(1, 1, 200)}>
        <rect x="196" y={GROUND - 216} width="64" height="216" rx="4" fill="var(--idle)" />
        <text className="story-text" x="228" y={GROUND - 230} textAnchor="middle">
          216 KB
        </text>
      </g>
      <path
        {...draw(1, 1, { delay: 700, draw: 700 })}
        d="M272 200Q350 200 350 336"
        pathLength={1}
        fill="none"
        stroke="var(--navy)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path {...show(1, 1, 1300)} d="M340 336l10 16l10 -16z" fill="var(--navy)" />
      <g {...show(1, 1, 1500, 's-pop')}>
        <rect
          x="318"
          y={GROUND - 27}
          width="64"
          height="27"
          rx="4"
          fill="var(--coral)"
          stroke="var(--coral-strong)"
          strokeWidth="2"
        />
      </g>
      <text {...show(1, 1, 1700)} className="s story-text" x="394" y={GROUND - 6}>
        27 KB
      </text>

      {/* 2: checked against the dictionary */}
      <g {...show(2, 2)}>
        <Robot x={100} />
      </g>
      <g {...show(2, 2, 300)}>
        <Bubble x={30} y={112} width={190} height={104} tail="M84 212L96 262L122 212Z" />
        <text className="story-text agents-jp" x="58" y="176">
          バス
        </text>
        <g fill="var(--bg)" stroke="var(--navy)" strokeWidth="3" strokeLinejoin="round">
          <ellipse cx="164" cy="164" rx="22" ry="13" />
          <path d="M186 164l16 -12v24z" />
        </g>
        <circle cx="154" cy="161" r="2.5" fill="var(--navy)" />
      </g>
      <path
        {...draw(2, 2, { delay: 900, draw: 400 })}
        d="M136 140l58 48M194 140l-58 48"
        pathLength={1}
        stroke="var(--coral-strong)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        {...draw(2, 2, { delay: 1200, draw: 600 })}
        d="M148 330H272"
        pathLength={1}
        stroke="var(--idle)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g {...show(2, 2, 1300)}>
        <g fill="var(--bg)" stroke="var(--navy)" strokeWidth="3">
          <path d="M284 248V320a56 14 0 0 0 112 0V248" />
          <path d="M284 272a56 14 0 0 0 112 0M284 296a56 14 0 0 0 112 0" fill="none" />
          <ellipse cx="340" cy="248" rx="56" ry="14" />
        </g>
        <text className="story-text jo-small" x="340" y="364" textAnchor="middle">
          dictionary
        </text>
      </g>
      <g {...show(2, 2, 1800)}>
        <rect
          x="300"
          y="168"
          width="72"
          height="42"
          rx="8"
          fill="var(--coral)"
          stroke="var(--coral-strong)"
          strokeWidth="3"
        />
        <path d="M308 178h16v12h-16zM330 178h16v12h-16zM352 178h12v12h-12z" fill="var(--bg)" />
        <circle cx="316" cy="212" r="7" fill="var(--navy)" />
        <circle cx="356" cy="212" r="7" fill="var(--navy)" />
      </g>
      <path
        {...draw(2, 2, { delay: 2100, draw: 400 })}
        d="M384 190l10 11l20 -26"
        pathLength={1}
        fill="none"
        stroke="var(--navy)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 3: icons, rendered and looked at */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 40 + i * 70;
        return (
          <g key={x} {...show(3, 3, i * 120)}>
            <rect
              x={x}
              y="40"
              width="52"
              height="52"
              rx="6"
              fill="var(--bg)"
              stroke="var(--idle)"
              strokeWidth="3"
            />
            <path
              d={`M${x + 12} ${i % 2 === 0 ? 74 : 62}l10 -14l8 22l12 -18`}
              fill="none"
              stroke="var(--muted)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M${x + 40} ${36}l12 12M${x + 52} ${36}l-12 12`}
              stroke="var(--coral-strong)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <text {...show(3, 3, 700)} className="s story-text jo-small" x="40" y="124">
        six rounds without looking
      </text>
      <g {...show(3, 3, 900)}>
        <Table x={236} width={176} />
        <rect
          x="210"
          y="176"
          width="228"
          height="124"
          rx="10"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="4"
        />
        <path d="M324 300V330M300 336h48" stroke="var(--navy)" strokeWidth="4" />
      </g>
      {variants.map(({ x, y, r }, i) => (
        <circle
          key={`${x}-${y}`}
          {...show(3, 3, 1200 + i * 40, 's-pop')}
          cx={x}
          cy={y}
          r={r}
          fill={i === 13 ? 'var(--coral)' : 'var(--bg)'}
          stroke={i === 13 ? 'var(--coral-strong)' : 'var(--navy)'}
          strokeWidth="2"
        />
      ))}

      {/* 4: two judges, two scores */}
      <g {...show(4, 4)}>
        <rect
          x="186"
          y="86"
          width="108"
          height="100"
          rx="6"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="4"
        />
        <Pixels x={198} y={100} size={12} rows={heart} fill="var(--coral)" />
      </g>
      <g {...show(4, 4, 300)}>
        <Robot x={86} scale={0.9} />
        <Robot x={394} scale={0.9} />
      </g>
      <g {...show(4, 4, 800)}>
        <Bubble x={34} y={192} width={104} height={64} tail="M74 252L84 284L100 252Z" />
        <text className="story-figure" x="86" y="238" textAnchor="middle">
          7.8
        </text>
      </g>
      <g {...show(4, 4, 1300)}>
        <Bubble x={342} y={192} width={104} height={64} tail="M380 252L396 284L406 252Z" />
        <text className="story-figure" x="394" y="238" textAnchor="middle">
          5.5
        </text>
      </g>

      {/* 5: three judges and five images with known scores */}
      {references.map((rows, i) => {
        const x = 32 + i * 84;
        return (
          <g key={x} {...show(5, 5, i * 160)}>
            <rect
              x={x}
              y="52"
              width="64"
              height="64"
              rx="6"
              fill="var(--bg)"
              stroke="var(--navy)"
              strokeWidth="3"
            />
            <Pixels x={x + 14} y={66} size={12} rows={rows} fill="var(--coral)" />
            <path
              d={`M${x + 20} 138l8 9l16 -20`}
              fill="none"
              stroke="var(--navy)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
      <g {...show(5, 5, 900)}>
        <rect
          x="196"
          y="176"
          width="88"
          height="80"
          rx="6"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="4"
        />
        <Pixels x={212} y={190} size={8} rows={heart} fill="var(--coral)" />
      </g>
      {[110, 236, 362].map((x, i) => (
        <g key={x} {...show(5, 5, 1100 + i * 200)}>
          <Robot x={x} scale={0.86} />
        </g>
      ))}

      {/* 6: one writer, four reviewers */}
      <g {...show(6, 99)}>
        <Robot x={78} scale={1.1} />
        <path
          d="M132 392v-16h62v16zM136 376v-16h56v16zM130 360v-16h60v16z"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
      {/* My evenings are free again. */}
      <path
        {...show(6, 99, 1800)}
        d="M436 150a30 30 0 1 0 22 46a24 24 0 1 1 -22 -46z"
        fill="var(--coral)"
        stroke="var(--coral-strong)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {reviewers.map(({ x, scale }, i) => (
        <g key={x} {...show(6, 99, 300 + i * 150)}>
          <Person x={x} scale={scale} tone="var(--coral-strong)" arms="rest" />
        </g>
      ))}
      {reviewers.map(({ x, scale }, i) => (
        <path
          key={x}
          {...draw(6, 99, { delay: 1100 + i * 150, draw: 300 })}
          d={`M${x - 10} ${GROUND - 140 * scale}l7 8l14 -18`}
          pathLength={1}
          fill="none"
          stroke="var(--navy)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      <Me
        path={[{ x: 100 }, { x: 440 }, { x: 120 }, { x: 240 }, { x: 440 }, { x: 444 }]}
        poses={[
          { arms: 'forward', from: 1, until: 1 },
          { arms: 'wave', from: 2, until: 2 },
          { arms: 'forward', from: 3, until: 3 },
          { arms: 'rest', from: 4, until: 5 },
          { arms: 'up', from: 6, until: 99 },
        ]}
      />

      <Caption from={1} until={1}>
        rules every agent reads first
      </Caption>
      <Caption from={2} until={2}>
        バス is a bus, not a fish
      </Caption>
      <Caption from={3} until={3}>
        draw it, look at it, fix it
      </Caption>
      <Caption from={4} until={4}>
        the same image, two scores
      </Caption>
      <Caption from={5} until={5}>
        five images with known scores
      </Caption>
      <Caption from={6} until={6}>
        one writer, four reviewers
      </Caption>
      <text {...show(6, 99, 900)} className="s story-figure" x="24" y="52">
        2,312 stories
      </text>
    </svg>
  );
}

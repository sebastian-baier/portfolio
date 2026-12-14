import type { CSSProperties } from 'react';
import { Bubble, Caption, Ground, Laptop, Me, Person, Robot } from '../cartoon';
import { worldOutline } from '../geo/outlines';
import { arc, projectWorld } from '../geo/project';
import { draw, show } from '../show';

const home = projectWorld([11, 49.5]);
/** The middle of Japan, not a city. */
const japan = projectWorld([138, 36.5]);
const route = arc(home, japan, 0.28);

/** Before the zoom, the map is centred on Nuremberg. */
const worldStyle = {
  transformOrigin: `${home[0]}px ${home[1]}px`,
  '--hub-x': `${Math.round(240 - home[0])}px`,
  '--hub-y': `${Math.round(240 - home[1])}px`,
} as CSSProperties;

const formats = ['Workshops', 'Half-day sessions', '1:1 coaching', 'Two weeks in Japan'];
const audiences = [
  { label: 'Developers', x: 290, y: 218 },
  { label: 'Apprentices', x: 412, y: 218 },
  { label: 'Business teams', x: 290, y: 372 },
  { label: 'Executives', x: 412, y: 372 },
];
const introduced = [
  'Local AI for exam preparation',
  'Excel automations',
  'Training material made with AI',
];
const system = [
  { label: 'An author picks a topic', who: 'author' },
  { label: 'An AI agent drafts', who: 'robot' },
  { label: 'The author edits and releases', who: 'author' },
  { label: 'Automated checks block errors', who: 'check' },
] as const;

type ChipProps = { x: number; y: number; width: number; label: string; tone: 'did' | 'spread' };

function Chip({ x, y, width, label, tone }: ChipProps) {
  const did = tone === 'did';
  return (
    <>
      <rect
        x={x}
        y={y}
        width={width}
        height="52"
        rx="10"
        fill={did ? 'var(--navy)' : 'var(--bg)'}
        stroke={did ? 'var(--navy)' : 'var(--coral-strong)'}
        strokeWidth="2"
      />
      <text
        className="story-text"
        x={x + width / 2}
        y={y + 33}
        textAnchor="middle"
        style={{ fill: did ? 'var(--bg)' : 'var(--text)' }}
      >
        {label}
      </text>
    </>
  );
}

function Fades() {
  return (
    <defs>
      <linearGradient id="en-fade-x">
        <stop offset="0" stopColor="#000" />
        <stop offset="0.1" stopColor="#fff" />
        <stop offset="0.9" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <linearGradient id="en-fade-y" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.18" stopColor="#000" />
        <stop offset="0.3" stopColor="#fff" />
        <stop offset="0.76" stopColor="#fff" />
        <stop offset="0.86" stopColor="#000" />
      </linearGradient>
      <mask id="en-fade-x-mask" maskUnits="userSpaceOnUse" x="-5" y="0" width="490" height="480">
        <rect x="-5" width="490" height="480" fill="url(#en-fade-x)" />
      </mask>
      <mask id="en-fade-y-mask" maskUnits="userSpaceOnUse" x="-5" y="0" width="490" height="480">
        <rect x="-5" width="490" height="480" fill="url(#en-fade-y)" />
      </mask>
    </defs>
  );
}

export function EnablementVisual() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Cartoon and map. One person trains developers, apprentices, business teams and executives, travels from Nuremberg to Japan, and builds a content system in which authors and an AI agent work together. Label: around 30 trainings."
    >
      <Fades />

      {/* 1: me and an AI agent */}
      <g {...show(1, 1)}>
        <Ground />
        <Robot x={326} scale={1.15} />
      </g>
      <g {...show(1, 1, 300)}>
        <Laptop x={240} y={344} />
        <path
          d={'M196 344h88M206 344v48M274 344v48'}
          stroke="var(--muted)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <g {...show(1, 1, 600)}>
        <Bubble x={172} y={146} width={132} height={74} tail="M196 216L176 258L226 216Z" />
        <text className="story-figure" x="238" y="197" textAnchor="middle">
          AI
        </text>
      </g>

      {/* 2: formats and audiences */}
      <g {...show(2, 2, 200)}>
        <rect
          x="18"
          y="70"
          width="196"
          height="176"
          rx="8"
          fill="var(--bg)"
          stroke="var(--navy)"
          strokeWidth="3"
        />
      </g>
      {formats.map((label, row) => (
        <text
          key={label}
          {...show(2, 2, 500 + row * 160)}
          className="s story-text jo-small"
          x="34"
          y={108 + row * 37}
        >
          {label}
        </text>
      ))}
      {audiences.map(({ label, x, y }, i) => (
        <g key={label} {...show(2, 2, 1100 + i * 140)}>
          <Person x={x} y={y} scale={0.78} tone="var(--coral-strong)" arms="rest" />
          <text className="story-text jo-small" x={x} y={y + 24} textAnchor="middle">
            {label}
          </text>
        </g>
      ))}

      {/* 3 and 6: to Japan */}
      <g className="en-world" style={worldStyle}>
        <g mask="url(#en-fade-y-mask)">
          <path d={worldOutline} fill="var(--land)" mask="url(#en-fade-x-mask)" />
        </g>
        <path
          {...draw(3, 99, { delay: 900, draw: 1400 })}
          d={route}
          pathLength={1}
          fill="none"
          stroke="var(--coral-strong)"
          strokeWidth="3"
        />
        <circle cx={home[0]} cy={home[1]} r="8" fill="var(--navy)" />
        <g {...show(3, 99, 2100)}>
          <circle
            cx={japan[0]}
            cy={japan[1]}
            r="8"
            fill="var(--coral)"
            stroke="var(--coral-strong)"
            strokeWidth="2"
          />
          <text className="story-text" x={japan[0] + 20} y={japan[1] + 34} textAnchor="end">
            Japan
          </text>
        </g>
        <g className="en-traveller" style={{ offsetPath: `path('${route}')` }}>
          <Person x={0} y={-4} scale={0.46} tone="var(--navy)" arms="up" me />
        </g>
      </g>

      {/* 4: participants */}
      {introduced.map((label, row) => (
        <g key={label} {...show(4, 4, row * 220)}>
          <Person
            x={54}
            y={146 + row * 120}
            scale={0.78}
            tone="var(--coral-strong)"
            arms={row === 1 ? 'up' : 'wave'}
          />
          <Chip x={104} y={80 + row * 120} width={352} label={label} tone="spread" />
        </g>
      ))}

      {/* 5: the content system */}
      {system.map(({ label, who }, row) => {
        const y = 36 + row * 98;
        return (
          <g key={label} {...show(5, 5, row * 260)}>
            {row > 0 && <path d={`M284 ${y - 46}V${y}`} stroke="var(--idle)" strokeWidth="3" />}
            {who === 'author' && (
              <Person x={62} y={y + 66} scale={0.66} tone="var(--coral-strong)" arms="forward" />
            )}
            {who === 'robot' && <Robot x={62} y={y + 64} scale={0.7} />}
            {who === 'check' && (
              <path
                d={`M40 ${y + 26}l16 18l30 -36`}
                fill="none"
                stroke="var(--navy)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <Chip
              x={112}
              y={y}
              width={344}
              label={label}
              tone={who === 'author' ? 'spread' : 'did'}
            />
          </g>
        );
      })}

      <g {...show(1, 2)}>
        <Me
          path={[{ x: 158 }, { x: 112 }]}
          poses={[
            { arms: 'forward', from: 1, until: 1 },
            { arms: 'wave', from: 2, until: 2 },
          ]}
        />
      </g>

      <Caption from={1} until={1}>
        since 2025
      </Caption>
      <Caption from={2} until={2}>
        formats and audiences
      </Caption>
      <Caption from={4} until={4}>
        introduced by participants
      </Caption>
      <Caption from={5} until={5}>
        ~300 learning units
      </Caption>
      <text {...show(6, 99, 900)} className="s story-figure" x="24" y="52">
        ~30 trainings
      </text>
    </svg>
  );
}

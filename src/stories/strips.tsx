import type { ReactNode } from 'react';
import { Bubble, Person, Robot } from './cartoon';
import { draw, show } from './show';

const FLOOR = 158;

type PanelProps = { children: ReactNode };

function Panel({ children }: PanelProps) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden="true">
      <path d={`M14 ${FLOOR}H226`} stroke="var(--idle)" strokeWidth="3" strokeLinecap="round" />
      {children}
    </svg>
  );
}

function Me({ x, arms }: { x: number; arms: 'rest' | 'up' | 'forward' | 'wave' }) {
  return <Person x={x} y={FLOOR} scale={0.84} tone="var(--navy)" arms={arms} me />;
}

function Phone({ x, children }: { x: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 26)`}>
      <rect width="68" height="118" rx="12" fill="var(--bg)" stroke="var(--navy)" strokeWidth="4" />
      <path d="M26 108h16" stroke="var(--idle)" strokeWidth="4" strokeLinecap="round" />
      {children}
    </g>
  );
}

function Card({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width="46"
        height="52"
        rx="8"
        fill="var(--bg)"
        stroke="var(--coral-strong)"
        strokeWidth="3"
      />
      <text className="strip-text" x="23" y="35" textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

const gymnasia = [
  {
    caption: 'A hackathon: learn Solidity and build a prototype in 48 hours.',
    drawing: (
      <Panel>
        <g {...show(1)}>
          <Me x={62} arms="forward" />
          <path
            d="M84 112h66M94 112v46M140 112v46"
            stroke="var(--muted)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M98 108h38M104 104l-4 -24h34l-4 24z"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
        <g {...show(1, 99, 250)}>
          <circle
            cx="186"
            cy="54"
            r="33"
            fill="var(--bg)"
            stroke="var(--coral-strong)"
            strokeWidth="4"
          />
          <text className="strip-text strip-small" x="186" y="61" textAnchor="middle">
            48 h
          </text>
        </g>
      </Panel>
    ),
  },
  {
    caption: 'We win, and it becomes a company.',
    drawing: (
      <Panel>
        <g {...show(2)}>
          <Me x={76} arms="up" />
        </g>
        <g {...show(2, 99, 250, 's-pop')}>
          <path
            d="M144 64h52v22a26 26 0 0 1 -52 0zM144 70h-15q0 24 21 26M196 70h15q0 24 -21 26M170 112v18M150 138h40"
            fill="var(--coral)"
            stroke="var(--coral-strong)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <path
          {...draw(2, 99, { delay: 500, draw: 500 })}
          d="M170 50V36M134 52L124 42M206 52L216 42"
          pathLength={1}
          stroke="var(--coral-strong)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </Panel>
    ),
  },
  {
    caption: 'I pitch to companies like Guardian and Technogym. I am scared, and I learn a lot.',
    drawing: (
      <Panel>
        <g {...show(3)}>
          <Me x={44} arms="wave" />
        </g>
        <g {...show(3, 99, 300)}>
          <Bubble x={66} y={8} width={72} height={46} tail="M74 50L60 64L94 52Z" />
          <path
            d="M82 44V34M98 44V26M114 44V18"
            stroke="var(--coral)"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
        <g {...show(3, 99, 600)}>
          <path
            d="M128 122h92M138 122v36M210 122v36"
            stroke="var(--muted)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Person x={150} y={FLOOR - 10} scale={0.72} tone="var(--coral-strong)" arms="rest" />
          <Person x={196} y={FLOOR - 10} scale={0.72} tone="var(--coral-strong)" arms="rest" />
        </g>
      </Panel>
    ),
  },
  {
    caption:
      'GymWallet: our own wallet for CrossFit and gyms. Launched on iOS and Android, no longer available.',
    drawing: (
      <Panel>
        <g {...show(4)}>
          <Me x={54} arms="up" />
        </g>
        <g {...show(4, 99, 250)}>
          <Phone x={128}>
            <rect
              x="12"
              y="34"
              width="44"
              height="32"
              rx="6"
              fill="var(--coral)"
              stroke="var(--coral-strong)"
              strokeWidth="3"
            />
            <circle cx="45" cy="50" r="5" fill="var(--bg)" />
            <path d="M14 86h40" stroke="var(--navy)" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M18 78v16M50 78v16"
              stroke="var(--navy)"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </Phone>
        </g>
      </Panel>
    ),
  },
];

const japanji = [
  {
    caption: 'I am learning Japanese myself, and almost gave up more than once.',
    drawing: (
      <Panel>
        <g {...show(1)}>
          <Me x={74} arms="forward" />
          <path
            d="M92 106l18 -6l18 6v26l-18 -6l-18 6zM110 100v26"
            fill="var(--bg)"
            stroke="var(--coral-strong)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
        <g {...show(1, 99, 300)}>
          <Bubble x={122} y={14} width={78} height={62} tail="M132 70L104 86L152 74Z" />
          <text className="strip-text" x="161" y="56" textAnchor="middle">
            あ
          </text>
        </g>
      </Panel>
    ),
  },
  {
    caption: 'In progress: a visual novel, co-written with AI.',
    drawing: (
      <Panel>
        <g {...show(2)}>
          <Me x={50} arms="forward" />
        </g>
        <g {...show(2, 99, 300)}>
          <path
            d="M86 60h64v74h-64zM98 78h40M98 92h40M98 106h26"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
        <g {...show(2, 99, 600)}>
          <Robot x={192} y={FLOOR} scale={0.84} />
        </g>
      </Panel>
    ),
  },
  {
    caption: 'It starts in English or German and becomes more and more Japanese.',
    drawing: (
      <Panel>
        {[
          ['a cat', 14],
          ['a ねこ', 92],
          ['ねこ', 170],
        ].map(([word, x], i) => (
          <g key={word} {...show(3, 99, i * 350)}>
            <rect
              x={x}
              y="62"
              width="58"
              height="46"
              rx="8"
              fill="var(--bg)"
              stroke="var(--coral-strong)"
              strokeWidth="3"
            />
            <text className="strip-text strip-tiny" x={Number(x) + 29} y="91" textAnchor="middle">
              {word}
            </text>
          </g>
        ))}
        <path
          {...draw(3, 99, { delay: 900, draw: 500 })}
          d="M76 85h10M154 85h10"
          pathLength={1}
          stroke="var(--navy)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </Panel>
    ),
  },
  {
    caption: 'On the way you learn grammar and the script, with spaced repetition.',
    drawing: (
      <Panel>
        <g {...show(4)}>
          <Me x={50} arms="up" />
        </g>
        <g {...show(4, 99, 250)}>
          <Card x={138} y={56}>
            日
          </Card>
        </g>
        <path
          {...draw(4, 99, { delay: 400, draw: 900 })}
          d="M126 82a36 36 0 1 1 36 36"
          pathLength={1}
          fill="none"
          stroke="var(--navy)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          {...show(4, 99, 1200)}
          d="M170 108l-14 10l14 10z"
          fill="var(--navy)"
          stroke="var(--navy)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </Panel>
    ),
  },
];

const brain = [
  {
    caption: 'My first n8n project. I built all three workflows myself, in the n8n editor.',
    drawing: (
      <Panel>
        <g {...show(1)}>
          <Me x={52} arms="forward" />
          <path
            d="M84 124h140M94 124v34M214 124v34"
            stroke="var(--muted)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M154 110v14" stroke="var(--navy)" strokeWidth="4" strokeLinecap="round" />
          <rect
            x="98"
            y="34"
            width="112"
            height="76"
            rx="8"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="4"
          />
        </g>
        {/* Three workflows: capture, serve, chat. */}
        {[108, 143, 178].map((x, i) => (
          <rect
            key={x}
            {...show(1, 99, 300 + i * 300)}
            x={x}
            y="62"
            width="22"
            height="20"
            rx="5"
            fill="var(--coral)"
            stroke="var(--coral-strong)"
            strokeWidth="3"
          />
        ))}
        <path
          {...draw(1, 99, { delay: 1200, draw: 500 })}
          d="M130 72h13M165 72h13"
          pathLength={1}
          stroke="var(--navy)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </Panel>
    ),
  },
  {
    caption:
      'Claude Code drafted the prompt, docs and sample notes. I reviewed every rule and every diff.',
    drawing: (
      <Panel>
        <g {...show(2)}>
          <Me x={56} arms="forward" />
        </g>
        <g {...show(2, 99, 250)}>
          <Robot x={166} y={FLOOR} scale={0.84} />
        </g>
        <g {...show(2, 99, 550, 's-pop')}>
          <path
            d="M92 80h40v50h-40zM100 94h24M100 106h24M100 118h14"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
        <path
          {...draw(2, 99, { delay: 900, draw: 500 })}
          d="M98 58l9 9l18 -20"
          pathLength={1}
          fill="none"
          stroke="var(--coral-strong)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Panel>
    ),
  },
  {
    caption: 'The MCP server checks the rule twice before an agent gets an entry.',
    drawing: (
      <Panel>
        <g {...show(3)}>
          <rect
            x="82"
            y="46"
            width="58"
            height="112"
            rx="6"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="4"
          />
          <path d="M94 64h34M94 78h34" stroke="var(--idle)" strokeWidth="4" strokeLinecap="round" />
          <Robot x={210} y={FLOOR} scale={0.72} />
        </g>
        {/* A confidential entry, with a lock. It stays outside. */}
        <g {...show(3, 99, 250)}>
          <rect
            x="16"
            y="96"
            width="34"
            height="42"
            rx="5"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="3"
          />
          <path
            d="M28 116v-5a5 5 0 0 1 10 0v5"
            fill="none"
            stroke="var(--navy)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect
            x="24"
            y="116"
            width="18"
            height="13"
            rx="2"
            fill="var(--coral)"
            stroke="var(--coral-strong)"
            strokeWidth="2"
          />
        </g>
        {/* Two checks of the same rule. */}
        {[104, 134].map((y, i) => (
          <g key={y}>
            <circle
              {...show(3, 99, 550 + i * 300)}
              cx="111"
              cy={y}
              r="11"
              fill="var(--bg)"
              stroke="var(--coral-strong)"
              strokeWidth="3"
            />
            <path
              {...draw(3, 99, { delay: 650 + i * 300, draw: 300 })}
              d={`M105 ${y}l4 4l8 -8`}
              pathLength={1}
              fill="none"
              stroke="var(--coral-strong)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {/* A published entry reaches the agent. */}
        <g {...show(3, 99, 1150, 's-pop')}>
          <path
            d="M150 96h34v42h-34zM158 108h18M158 118h18M158 128h10"
            fill="var(--bg)"
            stroke="var(--navy)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      </Panel>
    ),
  },
  {
    caption: 'Its limits: keyword search, one shared token, and not hardened for production.',
    drawing: (
      <Panel>
        {/* Two clients, the n8n chat agent and Claude Code, share one token. */}
        <g {...show(4)}>
          <Robot x={56} y={FLOOR} scale={0.84} />
        </g>
        <g {...show(4, 99, 250)}>
          <Robot x={184} y={FLOOR} scale={0.84} />
        </g>
        <g {...show(4, 99, 600, 's-pop')}>
          <circle
            cx="101"
            cy="124"
            r="12"
            fill="var(--coral)"
            stroke="var(--coral-strong)"
            strokeWidth="4"
          />
          <path
            d="M113 124h38M139 124v11M148 124v8"
            stroke="var(--coral-strong)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </Panel>
    ),
  },
];

/** Four drawings with a caption each. The captions are real text. */
export const strips = { gymnasia, japanji, brain };

export type StripName = keyof typeof strips;

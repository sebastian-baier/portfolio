import type { ReactNode } from 'react';
import { Bulb, Person, Robot, Window } from '@/stories/cartoon';

const FLOOR = 100;

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 180 112" aria-hidden="true" className="skill-icon">
      <path d={`M10 ${FLOOR}H170`} stroke="var(--idle)" strokeWidth="3" strokeLinecap="round" />
      {children}
    </svg>
  );
}

function Me({ x, arms }: { x: number; arms: 'rest' | 'up' | 'forward' | 'wave' }) {
  return <Person x={x} y={FLOOR} scale={0.7} tone="var(--navy)" arms={arms} me />;
}

function Others({ places }: { places: [x: number, opacity: number][] }) {
  return (
    <>
      {places.map(([x, opacity]) => (
        <g key={x} opacity={opacity}>
          <Person x={x} y={FLOOR} scale={0.5} tone="var(--coral-strong)" arms="rest" />
        </g>
      ))}
    </>
  );
}

export const skillIcons = {
  advising: (
    <Icon>
      <Me x={44} arms="forward" />
      <path
        d="M66 72h48M72 72v28M108 72v28"
        stroke="var(--muted)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Person x={136} y={FLOOR} scale={0.7} tone="var(--coral-strong)" mood="happy" />
      <Bulb x={90} y={34} scale={0.7} />
    </Icon>
  ),
  teaching: (
    <Icon>
      <rect
        x="10"
        y="10"
        width="64"
        height="46"
        rx="5"
        fill="var(--bg)"
        stroke="var(--navy)"
        strokeWidth="3"
      />
      <path d="M22 26h38M22 40h24" stroke="var(--coral)" strokeWidth="4" strokeLinecap="round" />
      <Me x={92} arms="wave" />
      <Others
        places={[
          [126, 1],
          [144, 0.65],
          [162, 0.3],
        ]}
      />
    </Icon>
  ),
  architecture: (
    <Icon>
      <Window x={92} y={10} scale={0.72} opacity={0.4} />
      <Window x={74} y={22} scale={0.72} opacity={0.7} />
      <Window x={56} y={36} scale={0.82} />
    </Icon>
  ),
  ai: (
    <Icon>
      <Robot x={64} y={FLOOR} scale={0.86} />
      <path
        d="M112 54l12 14l24 -32"
        fill="none"
        stroke="var(--navy)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  ),
  leading: (
    <Icon>
      <Others
        places={[
          [24, 0.35],
          [44, 0.8],
          [136, 0.8],
          [156, 0.35],
        ]}
      />
      <Me x={90} arms="up" />
    </Icon>
  ),
};

export type SkillIcon = keyof typeof skillIcons;

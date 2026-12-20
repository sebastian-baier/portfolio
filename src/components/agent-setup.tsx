import type { ReactNode } from 'react';
import { Person, Robot } from '@/stories/cartoon';

function Glyph({ children, view = '0 0 24 24' }: { children: ReactNode; view?: string }) {
  return (
    <svg
      viewBox={view}
      aria-hidden="true"
      className="glyph"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const glyphs = {
  task: (
    <Glyph>
      <path d="M9 4h6v3H9zM8 5.5H5.5v15h13v-15H16M8.5 12h7M8.5 16h5" />
    </Glyph>
  ),
  agent: (
    <Glyph view="-58 -118 116 126">
      <Robot x={0} y={0} />
    </Glyph>
  ),
  me: (
    <Glyph view="-62 -134 124 142">
      <Person x={0} y={0} tone="var(--navy)" arms="up" me />
    </Glyph>
  ),
  script: (
    <Glyph>
      <path d="M3.5 5.5h17v13h-17zM7.5 10l3 2-3 2M12.5 15h4" />
    </Glyph>
  ),
  commit: (
    <Glyph>
      <path d="M2.5 12H8M16 12h5.5" />
      <circle cx="12" cy="12" r="4" />
    </Glyph>
  ),
  allow: (
    <Glyph>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Glyph>
  ),
  ask: (
    <Glyph>
      <path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6M12 18.2v.1" />
    </Glyph>
  ),
  deny: (
    <Glyph>
      <path d="M7 7l10 10M17 7L7 17" />
    </Glyph>
  ),
  guard: (
    <Glyph>
      <path d="M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z" />
    </Glyph>
  ),
};

type FlowStep = {
  who: 'task' | 'agent' | 'me' | 'script' | 'commit';
  title: string;
  note?: string;
};

const flow: FlowStep[] = [
  { who: 'task', title: 'A task' },
  { who: 'agent', title: 'The agent writes its plan into the task list' },
  { who: 'me', title: 'I say OK', note: 'Before that, the agent changes nothing.' },
  {
    who: 'agent',
    title: 'The agent makes the change in its own copy of the code',
    note: 'The guard checks every action. Deleting a test, making a test easier to pass or skipping a failing test needs my OK.',
  },
  {
    who: 'agent',
    title: 'A second agent reviews the change with fresh eyes and posts its review in the chat',
  },
  { who: 'me', title: 'I say OK again', note: 'Before that, nothing is saved.' },
  {
    who: 'script',
    title: 'A script checks that it is still the same change',
    note: 'It compares a fingerprint of the change with the one from the review. If anything changed, it refuses to save.',
  },
  { who: 'commit', title: 'The change is saved as a commit' },
];

/** From a task to a commit, with the two points where I approve. */
export function ApprovalFlow() {
  return (
    <figure className="flow">
      <ol>
        {flow.map(({ who, title, note }) => (
          <li key={title} className="flow-step" data-who={who}>
            <span className="flow-icon">{glyphs[who]}</span>
            <p className="flow-title">{title}</p>
            {note && <p className="flow-note">{note}</p>}
          </li>
        ))}
      </ol>
    </figure>
  );
}

type Outcome = {
  verdict: 'allow' | 'ask' | 'deny';
  label: string;
  effect: string;
  examples: string[];
};

const outcomes: Outcome[] = [
  {
    verdict: 'allow',
    label: 'Allow',
    effect: 'It runs.',
    examples: ['Work inside the project folder'],
  },
  {
    verdict: 'ask',
    label: 'Ask',
    effect: 'It waits for my OK.',
    examples: [
      'Anything outside the project folder',
      'Uploading code',
      'Publishing anything',
      'Connecting to other servers',
    ],
  },
  {
    verdict: 'deny',
    label: 'Deny',
    effect: 'It never runs.',
    examples: [
      'Passwords, keys and .env files',
      'Changing its own settings or safety checks',
      'Everything, if the guard itself breaks',
    ],
  },
];

/** Every action an agent takes goes through the guard first. Three outcomes, with examples. */
export function GuardOutcomes() {
  return (
    <figure className="guard">
      <p className="guard-call">
        <span className="guard-icon">{glyphs.guard}</span>
        Every action an agent takes goes through the guard first
      </p>
      <ul className="guard-outcomes">
        {outcomes.map(({ verdict, label, effect, examples }) => (
          <li key={verdict} className="guard-outcome" data-verdict={verdict}>
            <p className="guard-verdict">
              <span className="guard-icon">{glyphs[verdict]}</span>
              {label}
            </p>
            <p className="guard-effect">{effect}</p>
            <ul>
              {examples.map((example) => (
                <li key={example} className="guard-example">
                  {example}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </figure>
  );
}

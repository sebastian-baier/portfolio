import type { StoryName } from '@/stories';

export type CaseStudyMeta = {
  title: string;
  /** One line under the title. */
  outcome: string;
  /** The hook on the home page card. */
  hook: string;
  /** The line on the home page card: my part, not the title again. */
  card: string;
  story: StoryName;
  facts: { label: string; value: string }[];
};

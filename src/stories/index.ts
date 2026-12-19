import { AgentsVisual } from './agents/visual';
import { EnablementVisual } from './enablement/visual';
import { GrowthVisual } from './growth/visual';
import { JourneyVisual } from './journey/visual';
import { MaintenanceVisual } from './maintenance/visual';
import { RolloutVisual } from './rollout/visual';

/** The step ids match the <Step> ids in the case study, in order. */
export const stories = {
  rollout: {
    Visual: RolloutVisual,
    steps: ['context', 'resistance', 'examples', 'curricula', 'result'],
  },
  growth: {
    Visual: GrowthVisual,
    steps: ['context', 'weekly', 'network', 'business-unit', 'next'],
  },
  maintenance: {
    Visual: MaintenanceVisual,
    steps: ['context', 'error', 'request', 'suggestion', 'result'],
  },
  journey: {
    Visual: JourneyVisual,
    steps: ['start', 'idea', 'pitch', 'teach', 'template', 'code', 'hr', 'team'],
  },
  enablement: {
    Visual: EnablementVisual,
    steps: ['context', 'formats', 'japan', 'participants', 'system', 'result'],
  },
  agents: {
    Visual: AgentsVisual,
    steps: ['context', 'grounding', 'icons', 'judges', 'references', 'stories'],
  },
};

export type StoryName = keyof typeof stories;

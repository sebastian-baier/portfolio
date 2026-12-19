import AiEnablement, { meta as aiEnablement } from './ai-enablement.mdx';
import CodingAgents, { meta as codingAgents } from './coding-agents.mdx';
import HrPlatform, { meta as hrPlatform } from './hr-platform.mdx';
import LearningPlatform, { meta as learningPlatform } from './learning-platform.mdx';
import MaintenanceDashboard, { meta as maintenanceDashboard } from './maintenance-dashboard.mdx';
import WebDevelopmentUnit, { meta as webDevelopmentUnit } from './web-development-unit.mdx';

/** Order here is the order on the home page and of the previous/next links. */
export const caseStudies = [
  { slug: 'hr-platform', meta: hrPlatform, Content: HrPlatform },
  { slug: 'coding-agents', meta: codingAgents, Content: CodingAgents },
  { slug: 'ai-enablement', meta: aiEnablement, Content: AiEnablement },
  { slug: 'web-development-unit', meta: webDevelopmentUnit, Content: WebDevelopmentUnit },
  { slug: 'learning-platform', meta: learningPlatform, Content: LearningPlatform },
  {
    slug: 'maintenance-dashboard',
    meta: maintenanceDashboard,
    Content: MaintenanceDashboard,
  },
];

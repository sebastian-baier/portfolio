import type { SkillIcon } from '@/components/skill-icons';

/** Every skill links to the place on the site that shows it. */
export const skills: { title: string; text: string; href: string; icon: SkillIcon }[] = [
  {
    title: 'Architecture and operations',
    text: 'Web applications with Next.js, TypeScript and Prisma, single sign-on and CI/CD. I wrote the service level agreements and operations documentation, and I handle support tickets.',
    href: '/work/hr-platform/#decisions',
    icon: 'architecture',
  },
  {
    title: 'AI with guardrails',
    text: 'An AI agent drafts, authors release, automated checks block mistakes. Around 300 learning units with templates, rules and context files.',
    href: '/work/ai-enablement/',
    icon: 'ai',
  },
  {
    title: 'Teaching and adoption',
    text: 'Curricula used at more than half of 10 sites. AI trainings from apprentices to executives, in German and English.',
    href: '/work/learning-platform/',
    icon: 'teaching',
  },
  {
    title: 'Advising and winning people over',
    text: 'I involve my customers: weekly rounds with HR, advice on their processes, feedback I collect and prioritize. I won over other plants with live demos, and I pitched a startup to companies including Guardian and Technogym.',
    href: '/work/hr-platform/',
    icon: 'advising',
  },
  {
    title: 'Building and leading teams',
    text: 'A web development unit I started on my own initiative. I am technical coach for its developers. I am also line manager for currently 20 IT apprentices, up to 35 at times, with feedback talks and goal setting.',
    href: '/work/web-development-unit/',
    icon: 'leading',
  },
];

export const dataProtection =
  'Data protection champion for my department since 2020: reviewing new tools and cloud services, documenting where data is stored and how long it is kept, training colleagues on GDPR.';

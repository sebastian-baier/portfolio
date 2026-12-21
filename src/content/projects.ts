import type { StripName } from '@/stories/strips';

type Project = {
  name: string;
  description: string;
  stack: string[];
  live?: string;
  /** A link to more about the project, on this site or to its code. */
  more?: { href: string; label: string };
  comic: StripName;
};

export const projects: Project[] = [
  {
    name: 'Japanji',
    description:
      'A Japanese learning app I designed and built on my own, with coding agents. The content lives apart from the app, in a small content system of my own with automated checks. It runs on my own Hetzner server, which I set up and secured myself.',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Coolify'],
    live: 'https://japanji.com/en',
    more: { href: '/work/coding-agents/', label: 'How I run the agents' },
    comic: 'japanji',
  },
  {
    name: 'Mini Company Brain',
    description:
      'My first n8n project, from December 2026, with data from a made-up company. The idea: agents only see what they are allowed to see. AI turns free notes into a fixed template, and review rules decide what gets published. An MCP server returns only published, non-confidential entries, to an n8n chat agent and to Claude Code.',
    stack: ['n8n Cloud', 'Claude', 'MCP'],
    more: {
      href: 'https://github.com/sebastian-baier/mini-company-brain',
      label: 'Code on GitHub',
    },
    comic: 'brain',
  },
  {
    name: 'Gymnasia / GymWallet',
    description:
      'A startup I co-founded after winning a hackathon, next to a full-time job and a part-time degree. 2020 to 2023, between Nuremberg and Boston.',
    stack: ['React Native', 'Solidity'],
    comic: 'gymnasia',
  },
];

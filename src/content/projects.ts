import type { StripName } from '@/stories/strips';

type Project = {
  name: string;
  description: string;
  stack: string[];
  live?: string;
  /** A link to more about the project on this site. */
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
    name: 'Gymnasia / GymWallet',
    description:
      'A startup I co-founded after winning a hackathon, next to a full-time job and a part-time degree. 2020 to 2023, between Nuremberg and Boston.',
    stack: ['React Native', 'Solidity'],
    comic: 'gymnasia',
  },
];

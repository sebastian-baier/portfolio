import type { MDXComponents } from 'mdx/types';
import { ApprovalFlow, GuardOutcomes } from '@/components/agent-setup';
import { Beliefs, ResearchNotes } from '@/components/beliefs';
import { Decisions } from '@/components/decisions';
import { Screenshot } from '@/components/screenshot';
import { ScrollStory, Step } from '@/components/scroll-story';

const components: MDXComponents = {
  ApprovalFlow,
  Beliefs,
  Decisions,
  GuardOutcomes,
  ResearchNotes,
  Screenshot,
  ScrollStory,
  Step,
  a: ({ href, children }) => (
    <a href={href} className="font-bold text-coral-strong underline underline-offset-4">
      {children}
    </a>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 font-serif text-3xl text-navy [p+&]:mt-12">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-10 mb-2 font-serif text-2xl leading-tight text-navy">{children}</h3>
  ),
  p: ({ children }) => <p className="my-2 max-w-[42.5rem]">{children}</p>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}

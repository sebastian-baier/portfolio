import type { MDXComponents } from 'mdx/types';
import { Decisions } from '@/components/decisions';
import { ScrollStory, Step } from '@/components/scroll-story';

const components: MDXComponents = {
  Decisions,
  ScrollStory,
  Step,
  h2: ({ children }) => <h2 className="mb-2 font-serif text-3xl text-navy">{children}</h2>,
  p: ({ children }) => <p className="my-2 max-w-[42.5rem]">{children}</p>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}

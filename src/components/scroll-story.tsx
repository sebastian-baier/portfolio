import type { ReactNode } from 'react';
import { type StoryName, stories } from '@/stories';
import { PlayOnce } from './play-once';
import { StoryFrame } from './story-frame';

export function ScrollStory({ story, children }: { story: StoryName; children: ReactNode }) {
  const { Visual, steps } = stories[story];
  return (
    <StoryFrame stepCount={steps.length} visual={<Visual />}>
      {children}
    </StoryFrame>
  );
}

export function Step({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} data-story-step="" className="story-step">
      {children}
    </section>
  );
}

/** The story played once in small. Decorative: the card text says the same. */
export function StoryThumbnail({ story, delay = 0 }: { story: StoryName; delay?: number }) {
  const { Visual, steps } = stories[story];
  return (
    <PlayOnce
      stepCount={steps.length}
      stepMs={2000}
      delay={delay}
      className="story-thumbnail"
      decorative
    >
      <Visual />
    </PlayOnce>
  );
}

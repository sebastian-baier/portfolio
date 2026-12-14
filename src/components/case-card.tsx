import type { CaseStudyMeta } from '@/content/work/types';
import { StoryThumbnail } from './scroll-story';

type Props = { slug: string; meta: CaseStudyMeta; index: number; wide: boolean };

export function CaseCard({ slug, meta, index, wide }: Props) {
  return (
    <a
      href={`/work/${slug}/`}
      className={`group flex flex-col overflow-hidden rounded-xl border border-rule transition-colors duration-200 hover:border-navy ${wide ? 'md:col-span-2 md:grid md:grid-cols-2' : ''}`}
    >
      <StoryThumbnail story={meta.story} delay={index * 150} />
      <div className="flex grow flex-col gap-3 p-6">
        <span className="font-serif text-3xl leading-tight text-navy">{meta.hook}</span>
        <h3 className="font-bold leading-snug">{meta.title}</h3>
        <p className="text-base text-muted">{meta.card}</p>
        <span className="mt-auto pt-2 text-base font-bold text-coral-strong group-hover:underline">
          Read the story{' '}
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </a>
  );
}

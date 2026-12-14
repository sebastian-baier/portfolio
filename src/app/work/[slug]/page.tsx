import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { caseStudies } from '@/content/work';

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((entry) => entry.slug === slug);
  return { title: study?.meta.title, description: study?.meta.outcome };
}

export default async function CaseStudyPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params;
  const index = caseStudies.findIndex((entry) => entry.slug === slug);
  const study = caseStudies[index];
  if (!study) notFound();

  const { meta, Content } = study;
  const previous = caseStudies[index - 1];
  const next = caseStudies[index + 1];

  return (
    <article className="container-x py-12">
      <p className="label">
        <a href="/#work" className="py-2 hover:underline">
          Work
        </a>
      </p>
      <h1 className="mt-3 max-w-3xl font-serif text-[2rem] leading-tight text-navy md:text-[2.75rem]">
        {meta.title}
      </h1>
      <p className="mt-4 max-w-2xl text-xl text-muted">{meta.outcome}</p>
      <dl className="my-8 flex flex-wrap gap-x-12 gap-y-4 border-y border-rule py-5">
        {meta.facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="label">{label}</dt>
            <dd className="text-base">{value}</dd>
          </div>
        ))}
      </dl>
      <Content />
      <nav
        aria-label="Case studies"
        className="mt-16 flex justify-between gap-6 border-t border-rule pt-6"
      >
        {previous ? <a href={`/work/${previous.slug}/`}>← {previous.meta.title}</a> : <span />}
        {next ? (
          <a href={`/work/${next.slug}/`} className="text-right">
            {next.meta.title} →
          </a>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

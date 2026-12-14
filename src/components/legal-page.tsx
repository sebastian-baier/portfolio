import type { ReactNode } from 'react';

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article lang="de" className="container-x py-12">
      <h1 className="font-serif text-[2rem] leading-tight text-navy md:text-[2.75rem]">{title}</h1>
      <div className="legal max-w-[42.5rem]">{children}</div>
    </article>
  );
}

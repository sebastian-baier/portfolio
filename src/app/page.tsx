import Image from 'next/image';
import { CaseCard } from '@/components/case-card';
import { ComicStrip } from '@/components/comic-strip';
import { ContactLinks } from '@/components/contact-links';
import { skillIcons } from '@/components/skill-icons';
import { projects } from '@/content/projects';
import { dataProtection, skills } from '@/content/skills';
import { caseStudies } from '@/content/work';

const heroFacts = [
  { value: 'Business unit', label: 'HR platform that started at one site' },
  { value: '10 sites', label: 'learning platform rolled out' },
  { value: '~30', label: 'AI trainings since 2025' },
  { value: '20', label: 'IT apprentices, line manager' },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-navy text-white">
        <div className="container-x pt-10 pb-14">
          <div className="flex items-center gap-4 sm:gap-10">
            <Image
              src="/photo.jpg"
              alt="Portrait of Sebastian Baier"
              width={160}
              height={160}
              loading="eager"
              className="size-20 shrink-0 rounded-full border-4 border-coral object-cover sm:size-40"
            />
            <div>
              <h1 className="font-serif text-[1.9rem] italic leading-[1.1] sm:text-6xl">
                Building software.
                <br />
                Enabling people.
              </h1>
              <div className="my-3 h-0.5 w-18 bg-coral sm:my-6" />
              <ul className="label label-on-navy flex flex-wrap gap-x-6">
                <li>Software architecture</li>
                <li>AI enablement</li>
                <li>Technical training</li>
              </ul>
            </div>
          </div>
          <p className="mt-6 max-w-3xl">
            Lead IT Architect & IT Trainer at Bosch in Nuremberg, since 2020. I build web
            applications and help people use new technology in their daily work.
          </p>
          <ul className="mt-8 grid max-w-5xl grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
            {heroFacts.map(({ value, label }) => (
              <li key={label} className="border-l-2 border-coral pl-4">
                <p className="font-serif text-3xl leading-tight">{value}</p>
                <p className="text-base">{label}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-10 gap-y-3 text-base">
            <ContactLinks />
            <p>Next.js, TypeScript, Prisma · German, English, intermediate Japanese</p>
          </div>

          <div className="mt-12 border-t border-white/25 pt-8">
            <h2 className="label label-on-navy mb-3">What drives me</h2>
            <p className="max-w-4xl font-serif text-xl italic leading-snug sm:text-2xl">
              I love building products that are easy and fun to use. I involve the people who’ll use
              them from day one, and I advise them along the way. And I love seeing my team get
              better step by step and have fun at work.{' '}
              <span className="text-coral-light not-italic">Let’s go!</span>
            </p>
          </div>
        </div>
      </section>

      <section
        id="work"
        aria-labelledby="work-heading"
        className="container-x scroll-mt-4 pt-16 pb-8"
      >
        <h2 id="work-heading" className="label mb-6">
          Selected work
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {caseStudies.map(({ slug, meta }, index) => (
            <CaseCard
              key={slug}
              slug={slug}
              meta={meta}
              index={index}
              wide={index === 0 && caseStudies.length % 2 === 1}
            />
          ))}
        </div>
      </section>

      <section
        id="skills"
        aria-labelledby="skills-heading"
        className="container-x scroll-mt-4 py-12"
      >
        <h2 id="skills-heading" className="label mb-6">
          What I bring
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map(({ title, text, href, icon }) => (
            <li key={title}>
              <a
                href={href}
                className="group flex h-full flex-col gap-3 rounded-xl border border-rule p-6 transition-colors duration-200 hover:border-navy"
              >
                {skillIcons[icon]}
                <h3 className="font-serif text-2xl leading-tight text-navy">{title}</h3>
                <p className="text-base">{text}</p>
                <span className="mt-auto pt-1 text-base font-bold text-coral-strong group-hover:underline">
                  See it →
                </span>
              </a>
            </li>
          ))}
          <li className="flex h-full flex-col gap-3 rounded-xl bg-box p-6">
            <h3 className="font-serif text-2xl leading-tight text-navy">Data protection</h3>
            <p className="text-base">{dataProtection}</p>
          </li>
        </ul>
      </section>

      <div className="container-x py-12">
        <section aria-labelledby="about-heading" className="mb-16 max-w-3xl">
          <h2 id="about-heading" className="label mb-4">
            About
          </h2>
          <p>
            I started with object-oriented PLC, C++ and C# software for production lines and moved
            on to web applications. I have a B.Sc. in Computer Science, earned part-time next to a
            full-time job, and I speak German, English and intermediate Japanese.
          </p>
        </section>

        <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-8">
          <h2 id="projects-heading" className="label mb-4">
            Projects
          </h2>
          {projects.map((project) => (
            <article key={project.name} className="mb-14">
              <h3 className="font-serif text-3xl text-navy">
                {project.live ? (
                  <a href={project.live} className="underline underline-offset-4">
                    {project.name}
                  </a>
                ) : (
                  project.name
                )}
              </h3>
              <p className="mt-2 max-w-3xl">{project.description}</p>
              <p className="mt-1 text-base text-muted">{project.stack.join(' · ')}</p>
              {project.more && (
                <p className="mt-2">
                  <a
                    href={project.more.href}
                    className="text-base font-bold text-coral-strong hover:underline"
                  >
                    {project.more.label} →
                  </a>
                </p>
              )}
              <ComicStrip strip={project.comic} />
            </article>
          ))}
        </section>
      </div>
    </>
  );
}

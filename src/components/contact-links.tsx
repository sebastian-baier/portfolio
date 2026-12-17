import { site } from '@/content/site';

export function ContactLinks() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      <li>
        <a href={`mailto:${site.email}`} className="py-2 underline underline-offset-4">
          Email
        </a>
      </li>
      <li>
        <a href={site.linkedin} className="py-2 underline underline-offset-4">
          LinkedIn
        </a>
      </li>
      <li>
        <a href={site.github} className="py-2 underline underline-offset-4">
          GitHub
        </a>
      </li>
      <li>
        <a href={site.gitlab} className="py-2 underline underline-offset-4">
          GitLab
        </a>
      </li>
    </ul>
  );
}

import { site } from '@/content/site';

export function SiteHeader() {
  return (
    <header className="bg-navy text-white">
      <div className="container-x flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-4">
        <a href="/" className="-my-2 py-2 font-serif text-xl">
          {site.name}
        </a>
        <nav aria-label="Main" className="flex gap-5 text-base">
          <a href="/#work" className="-my-2 py-2 hover:underline">
            Work
          </a>
          <a href="/#skills" className="-my-2 py-2 hover:underline">
            Skills
          </a>
          <a href="/#projects" className="-my-2 py-2 hover:underline">
            Projects
          </a>
          <a href="#contact" className="-my-2 py-2 hover:underline">
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}

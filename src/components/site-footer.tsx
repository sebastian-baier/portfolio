import { site } from '@/content/site';
import { ContactLinks } from './contact-links';

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-20 bg-navy text-white">
      <div className="container-x flex flex-wrap justify-between gap-x-12 gap-y-6 py-10">
        <div>
          <p className="mb-2 font-serif text-2xl">Get in touch</p>
          <ContactLinks />
        </div>
        <div className="self-end text-base">
          <p>{site.name}</p>
          <p className="flex gap-5">
            <a href="/impressum/" className="hover:underline">
              Legal notice (Impressum)
            </a>
            <a href="/datenschutz/" className="hover:underline">
              Privacy
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

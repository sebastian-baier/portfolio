import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { site } from '@/content/site';

export const metadata: Metadata = { title: 'Impressum', description: 'Impressum von baier.codes' };

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <h2>Angaben zum Anbieter</h2>
      <address className="not-italic">
        {site.name}
        {site.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
      <h2>Kontakt</h2>
      <p>
        E-Mail:{' '}
        <a href={`mailto:${site.email}`} className="py-2">
          {site.email}
        </a>
      </p>
      <h2>Kartendaten</h2>
      <p>Umrisse der Karten: Natural Earth (gemeinfrei). Positionen sind vereinfacht.</p>
    </LegalPage>
  );
}

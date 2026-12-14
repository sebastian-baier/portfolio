import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Datenschutz',
  description: 'Datenschutzerklärung von baier.codes',
};

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <h2>Verantwortlicher</h2>
      <address className="not-italic">
        {site.name}
        {site.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
        E-Mail:{' '}
        <a href={`mailto:${site.email}`} className="py-2">
          {site.email}
        </a>
      </address>

      <h2>Aufruf der Website</h2>
      <p>
        Beim Aufruf verarbeitet der Webserver technisch notwendige Verbindungsdaten, vor allem deine
        IP-Adresse, um die Seite auszuliefern. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das
        berechtigte Interesse am Betrieb der Website.
      </p>
      <p>Die Website wird bei der Hetzner Online GmbH in Deutschland gehostet.</p>

      <h2>Keine Cookies, kein Tracking</h2>
      <p>
        Die Website setzt keine Cookies, verwendet keine Analysedienste und lädt keine Inhalte von
        anderen Servern. Die Schriften liegen auf dem eigenen Server.
      </p>

      <h2>Kontakt per E-Mail</h2>
      <p>
        Wenn du mir schreibst, verarbeite ich deine Angaben, um dir zu antworten. Rechtsgrundlage
        ist Art. 6 Abs. 1 lit. f DSGVO. Ich lösche die Nachrichten, sobald sie nicht mehr gebraucht
        werden und keine Aufbewahrungspflichten bestehen.
      </p>

      <h2>Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17),
        Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch
        (Art. 21) sowie auf Beschwerde bei einer Aufsichtsbehörde (Art. 77).
      </p>

      <p>Stand: Dezember 2026</p>
    </LegalPage>
  );
}

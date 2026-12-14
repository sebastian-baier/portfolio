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

      <h2>Hosting und Aufruf der Website</h2>
      <p>
        Die Website wird bei Vercel Inc. in den USA gehostet. Beim Aufruf verarbeitet Vercel
        technisch notwendige Verbindungsdaten, vor allem deine IP-Adresse, um die Seite auszuliefern
        und den Betrieb abzusichern. Dazu gehören auch Server-Logs. Rechtsgrundlage ist Art. 6 Abs.
        1 lit. f DSGVO, das berechtigte Interesse an einem sicheren Betrieb der Website.
      </p>
      <p>
        Dabei können Daten in die USA übermittelt werden. Vercel ist nach dem EU-US Data Privacy
        Framework zertifiziert. Die Übermittlung stützt sich auf den Angemessenheitsbeschluss der
        EU-Kommission dazu (Art. 45 DSGVO). Einzelheiten stehen in der{' '}
        <a href="https://vercel.com/legal/privacy">Datenschutzerklärung von Vercel</a>.
      </p>

      <h2>Keine Cookies, kein Tracking</h2>
      <p>
        Die Website setzt keine Cookies, verwendet keine Analysedienste und lädt keine Inhalte von
        anderen Servern. Die Schriften werden mit der Website ausgeliefert.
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

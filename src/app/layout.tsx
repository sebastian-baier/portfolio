import type { Metadata } from 'next';
import { Crimson_Pro, Lato } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { site } from '@/content/site';
import '@/styles/globals.css';

const lato = Lato({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-lato' });
const crimson = Crimson_Pro({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-crimson',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: 'Software architect and trainer in Nuremberg. Building software. Enabling people.',
  // Copies of the site other than baier.codes are built with SITE_NOINDEX, so search engines skip them.
  robots: process.env.SITE_NOINDEX ? { index: false } : undefined,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${lato.variable} ${crimson.variable}`}>
      <head>
        <noscript>
          <style>
            {
              '.story .story-visual, .story-thumbnail, .comic-strip svg { visibility: visible !important; }'
            }
          </style>
        </noscript>
      </head>
      <body className="flex min-h-svh flex-col font-sans">
        <SiteHeader />
        <main className="grow">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

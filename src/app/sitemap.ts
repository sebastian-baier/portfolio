import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { caseStudies } from '@/content/work';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...caseStudies.map(({ slug }) => `/work/${slug}/`)].map((path) => ({
    url: `${site.url}${path}`,
  }));
}

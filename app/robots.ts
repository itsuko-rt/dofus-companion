import type { MetadataRoute } from 'next';
import { SITE_URL } from '../src/site.ts';
import { ENCY_SITEMAPS } from '../src/encyclopedia-shared.ts';

// Everything public is crawlable (AI crawlers included: no special rule, no promise either).
// Only the JSON API is blocked; account and profile pages carry "noindex" instead (a robots.txt
// block would stop crawlers from ever reading that noindex).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    // the main sitemap, then one per encyclopaedia kind (items, monsters, sets: app/encyclopedie/sitemap.ts)
    sitemap: [`${SITE_URL}/sitemap.xml`, ...Object.keys(ENCY_SITEMAPS).map((id) => `${SITE_URL}/encyclopedie/sitemap/${id}.xml`)],
    host: SITE_URL,
  };
}

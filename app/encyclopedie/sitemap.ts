import type { MetadataRoute } from 'next';
import { SITE_URL } from '../../src/site.ts';
import { latestDb } from '../../src/load.ts';
import { ENCY_SITEMAPS, sheetHrefs } from '../../src/encyclopedia.ts';

// Items, monsters and sets (≈ 27,700 sheets) get one sitemap per kind, each under the 50,000-URL limit:
// /encyclopedie/sitemap/objets.xml, …/monstres.xml, …/panoplies.xml (ENCY_SITEMAPS), all listed in robots.txt.
// Dungeons and zones stay in the main /sitemap.xml.
export function generateSitemaps() {
  return Object.keys(ENCY_SITEMAPS).map((id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const kind = ENCY_SITEMAPS[await id];
  const db = latestDb();
  if (!kind || !db) return [];
  const now = new Date();
  return sheetHrefs(db, kind).map((href) => ({ url: `${SITE_URL}${href}`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 }));
}

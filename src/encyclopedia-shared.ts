// Client-safe encyclopaedia types, sheet URLs and the drop-odds maths (no server code).
import { slugify } from './site.ts';

export type EncyKind = 'item' | 'monster' | 'dungeon' | 'zone' | 'set';
export const KIND_LABEL: Record<EncyKind, string> = { item: 'Objet', monster: 'Monstre', dungeon: 'Donjon', zone: 'Zone', set: 'Panoplie' };
/** Sheet URL: /encyclopedie/monstre/31-bouftou (the id decides, the slug is for people and search engines). */
export const encyHref = (kind: EncyKind, id: number, name: string) =>
  `/encyclopedie/${({ item: 'objet', monster: 'monstre', dungeon: 'donjon', zone: 'zone', set: 'panoplie' } as const)[kind]}/${id}-${slugify(name) || 'fiche'}`;
/** Sitemap id → sheet kind: /encyclopedie/sitemap/<id>.xml (app/encyclopedie/sitemap.ts, listed in robots.txt). */
export const ENCY_SITEMAPS: Record<string, EncyKind> = { objets: 'item', monstres: 'monster', panoplies: 'set' };
export interface SearchEntry { kind: EncyKind; id: number; name: string; sub: string; level: number | null; href: string }

/**
 * Exact probability for independent tries: rate in % per try (one character, one monster), n tries.
 * The rate is the game's base rate unless the player enters another; prospection, challenges and bonuses change it in
 * game through rules the game files do not describe, so they are not applied here.
 */
export function dropOdds(ratePct: number, tries: number) {
  const p = Math.min(1, Math.max(0, ratePct / 100));
  const n = Math.max(0, Math.floor(tries));
  const atLeastOne = p >= 1 ? 1 : 1 - (1 - p) ** n;
  /** tries needed for a given chance of at least one drop; null when the rate is 0 */
  const triesFor = (target: number) => (p <= 0 ? null : p >= 1 ? 1 : Math.ceil(Math.log(1 - target) / Math.log(1 - p)));
  return { atLeastOne, expected: p * n, for50: triesFor(0.5), for90: triesFor(0.9), for99: triesFor(0.99) };
}

// ---- item list (/encyclopedie/objets) ----------------------------------------------------------------------------
export const ITEMS_PER_PAGE = 100;
export interface ItemFilter { type: number | null; min: number; max: number; page: number }
/** URL query → item filter; anything malformed falls back to « all types, levels 1 to 200, page 1 ». */
export function parseItemFilter(q: Record<string, string | string[] | undefined>): ItemFilter {
  const int = (k: string, lo: number, hi: number) => {
    const v = q[k], n = Number.parseInt(Array.isArray(v) ? v[0] ?? '' : v ?? '', 10);
    return Number.isInteger(n) ? Math.min(hi, Math.max(lo, n)) : null;
  };
  const a = int('min', 1, 200) ?? 1, b = int('max', 1, 200) ?? 200;
  return { type: int('type', 1, 1e6), min: Math.min(a, b), max: Math.max(a, b), page: int('page', 1, 1e4) ?? 1 };
}
/** Same filter as a query string, without the defaults: « ?type=9&min=50 ». */
export function itemFilterQuery(f: ItemFilter) {
  const p = new URLSearchParams();
  if (f.type) p.set('type', String(f.type));
  if (f.min !== 1) p.set('min', String(f.min));
  if (f.max !== 200) p.set('max', String(f.max));
  if (f.page > 1) p.set('page', String(f.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

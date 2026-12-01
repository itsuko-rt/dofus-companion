// External quest guides. Dofus Pour Les Noobs page URLs come from its public sitemap
// (allowed by its robots.txt); a quest gets a link only when a page title matches its name
// (exactly, or by one of the narrow rules below). We only link: no page content is fetched or
// copied (DPLN terms forbid reproduction).

const ENTITY = /(a|e|i|o|u|y|c|n)(grave|acute|circ|uml|cedil|tilde)/g;

/** Normalised words of a quest name: lowercase, accents removed, punctuation dropped. */
export function nameKey(name: string): string {
  return name
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Same key from a DPLN (Weebly) page slug: "au-delagrave-du-mur" → "au dela du mur".
 * Accented letters are written as HTML entity names in their slugs, a typographic apostrophe as "rsquo".
 */
export function slugKey(slug: string): string {
  return slug.toLowerCase().replace(/\.html$/, '').replace(/[lr]squo/g, ' ').replace(ENTITY, '$1').replace(/oelig/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Keys a name may have in a DPLN slug. Their slugs either turn an apostrophe into a hyphen
 * ("l-artempeth") or drop it ("lelite" for « L'élite »), and drop the dots of initials
 * ("go-pardi" for « G.O. pardi ! »), so each spelling is tried.
 */
export function nameKeys(name: string): string[] {
  const noApos = name.replace(/['’‘`]/g, '');
  return [...new Set([name, noApos, name.replace(/\./g, ''), noApos.replace(/\./g, '')].map(nameKey))];
}

/** Key that ignores a final « s » on each word and the spaces: "Crocs en jambe" = "crocs-en-jambes". */
const looseKey = (key: string) => key.split(' ').map((w) => w.replace(/s$/, '')).join('');

/**
 * exact: same title. variant: same words up to a plural « s » or a space. series: one page for a numbered set.
 * calendar: an Almanax offering (« Offrande à … ») sent to DPLN's Almanax calendar page, which explains the offerings
 * and lists them by day: a page for all of them, not for that quest (ADR-0015). checked: a page opened by hand (ADR-0016).
 */
export type GuideRule = 'exact' | 'variant' | 'series' | 'calendar' | 'checked';
export interface GuideMatch { questId: number; url: string; rule: GuideRule }
/** Value stored in external_guide.status / achievement_guide.status for each rule. */
export const GUIDE_STATUS: Record<GuideRule, string> = { exact: 'auto_title_match', variant: 'auto_title_variant', series: 'auto_series_page', calendar: 'auto_almanax_calendar', checked: 'checked_by_hand' };

/**
 * Pages whose slug no rule can tie to the quest without guessing, each opened by hand on 2026-12-01 and seen to guide
 * that exact quest (ADR-0016). Quest name as in the game → DPLN slug. Used only for a quest still unlinked, whose name
 * is borne by one quest only, and while the sitemap has that slug once: a renamed page simply loses its link.
 */
export const CHECKED_PAGES: Record<string, string> = {
  'La serveuse Dame Cloude': 'la-tenanciegravere-dame-cloude.html', // the slug keeps an older title; the page is « Alignement 2 : La serveuse Dame Cloude »
  'Bienvenue au Krazybwork saloon': 'bienvenue-au-krazybwok-saloon.html', // typo in the slug, heading spelled right
  "L'essentiel est dans Lac Gelé": 'lessentiel-est-dans-le-lac-geleacute.html', // the page title adds « le »
  'La fatalité': 'la-fataliteacute-prologue.html', // « La fatalité (Prologue) », the Brâkmar version
  'Le Safari des âmes moniaques': 'le-safari-des-acircmes.html', // one page for the four stages
  'Le Safari des âmes hygdales': 'le-safari-des-acircmes.html',
  'Le Safari des âmes andalires': 'le-safari-des-acircmes.html',
  'Le Safari des âmes nésiques': 'le-safari-des-acircmes.html',
  "L'amour est aveugle": 'l-amour-aveugle.html', // heading is the exact title
  'Premières armes': 'premieres-armes.html', // the 3.6 tutorial quest; premiegraveres-armes.html is the archive of the quest removed in 2.29
  "Le monde à l'envers": 'le-monde-a-l-envers-partie1.html', // part 1 starts the quest and links part 2
};

/** Split "a b c" into ["a b", "c"]; null for a one-word key. */
const lastWord = (key: string): [string, string] | null => {
  const i = key.lastIndexOf(' ');
  return i > 0 ? [key.slice(0, i), key.slice(i + 1)] : null;
};

/** Words of `words` that, each used once, spell exactly `s` (null if none). */
function spell(s: string, words: string[]): string[] | null {
  if (!s) return [];
  for (const w of words) {
    if (!s.startsWith(w)) continue;
    const rest = spell(s.slice(w.length), words.filter((x) => x !== w));
    if (rest) return [w, ...rest];
  }
  return null;
}

/**
 * Title matches; an ambiguous name (several pages) gives no link rather than a guess. Three rules, in order:
 * 1. exact title (with the slug spellings of nameKeys);
 * 2. variant: same words but for a plural « s » or a space, for names of three words or more, when no other
 *    quest name shares that loose form;
 * 3. series: one page whose last word glues the last words of sibling quests, e.g.
 *    "kilukru-pour-touristeamateurspecialisteexpert" for « Kilukru pour touriste », « … pour amateur »…
 *    (needs a prefix of at least two words and at least two siblings spelled out exactly);
 * 4. checked: a quest still unlinked that is in CHECKED_PAGES gets that page (checked by hand), if the sitemap has it once;
 * 5. calendar: an unlinked « Offrande à … » quest gets the single « calendrier-de-lalmanax » page, if the sitemap has it.
 */
export function matchGuides(quests: { id: number; name: string }[], urls: string[]): GuideMatch[] {
  const byKey = new Map<string, string[]>();
  for (const url of urls) {
    const k = slugKey(url.split('/').pop() ?? '');
    if (k) byKey.set(k, [...(byKey.get(k) ?? []), url]);
  }
  const out: GuideMatch[] = [];
  const linked = new Set<number>(), claimed = new Set<string>();
  const add = (questId: number, url: string, rule: GuideRule) => { out.push({ questId, url, rule }); linked.add(questId); claimed.add(url); };

  for (const q of quests) {
    const hits = [...new Set(nameKeys(q.name).flatMap((k) => byKey.get(k) ?? []))];
    if (hits.length === 1) add(q.id, hits[0], 'exact');
  }

  const byLoose = new Map<string, string[]>();
  for (const [k, us] of byKey) byLoose.set(looseKey(k), [...(byLoose.get(looseKey(k)) ?? []), ...us]);
  const namesByLoose = new Map<string, Set<string>>();
  for (const q of quests) for (const k of nameKeys(q.name)) namesByLoose.set(looseKey(k), (namesByLoose.get(looseKey(k)) ?? new Set()).add(nameKey(q.name)));
  for (const q of quests) {
    if (linked.has(q.id) || nameKey(q.name).split(' ').length < 3) continue; // « Pious » ≠ a « piou » page: short names stay exact
    const loose = [...new Set(nameKeys(q.name).map(looseKey))];
    if (loose.some((l) => namesByLoose.get(l)!.size > 1)) continue; // another quest reads the same: do not pick
    const hits = [...new Set(loose.flatMap((l) => byLoose.get(l) ?? []))];
    if (hits.length === 1 && !claimed.has(hits[0])) add(q.id, hits[0], 'variant');
  }

  const siblings = new Map<string, Map<string, number[]>>(); // prefix → last word → quest ids
  for (const q of quests) {
    const parts = lastWord(nameKey(q.name));
    if (!parts || !parts[0].includes(' ')) continue;
    const m = siblings.get(parts[0]) ?? new Map<string, number[]>();
    m.set(parts[1], [...(m.get(parts[1]) ?? []), q.id]);
    siblings.set(parts[0], m);
  }
  for (const [k, us] of byKey) {
    const parts = lastWord(k), sib = parts && siblings.get(parts[0]);
    if (!sib || us.length !== 1 || claimed.has(us[0])) continue;
    const words = spell(parts[1], [...sib.keys()]);
    if (!words || words.length < 2) continue;
    for (const w of words) for (const id of sib.get(w)!) if (!linked.has(id)) add(id, us[0], 'series');
  }

  const bySlug = new Map<string, string[]>();
  for (const url of urls) { const s = url.split('/').pop() ?? ''; bySlug.set(s, [...(bySlug.get(s) ?? []), url]); }
  const nameCount = new Map<string, number>();
  for (const q of quests) nameCount.set(q.name, (nameCount.get(q.name) ?? 0) + 1);
  for (const q of quests) {
    const hit = !linked.has(q.id) && nameCount.get(q.name) === 1 && bySlug.get(CHECKED_PAGES[q.name] ?? '');
    if (hit && hit.length === 1) add(q.id, hit[0], 'checked');
  }

  const calendar = byKey.get('calendrier de lalmanax');
  if (calendar?.length === 1) for (const q of quests) if (!linked.has(q.id) && nameKey(q.name).startsWith('offrande a ')) add(q.id, calendar[0], 'calendar');
  return out;
}

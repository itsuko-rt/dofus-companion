// Cosmetic rewards of quests and achievements (titles, emotes, ornaments), named from the game data.
// Client-safe: no database access.

export interface CosmeticCounts {
  titles: number; emotes: number; ornaments?: number;
  /** one per reward id, null for an id the game data does not name; missing in databases imported before 2026-12-01 */
  titleNames?: (string | null)[]; emoteNames?: (string | null)[]; ornamentNames?: (string | null)[];
}
export interface Cosmetic { kind: 'Titre' | 'Attitude' | 'Ornement'; name: string | null }

/** Each named cosmetic reward once, plus one unnamed entry (« Titre » alone) when some are unknown or not named. */
export function cosmeticRewards(r: CosmeticCounts): Cosmetic[] {
  const out: Cosmetic[] = [];
  const add = (kind: Cosmetic['kind'], count: number, names: (string | null)[] | undefined) => {
    const known = new Set((names ?? []).filter((n): n is string => !!n));
    for (const name of known) out.push({ kind, name });
    if (names ? names.some((n) => !n) : count > 0) out.push({ kind, name: null });
  };
  add('Titre', r.titles, r.titleNames);
  add('Attitude', r.emotes, r.emoteNames);
  add('Ornement', r.ornaments ?? 0, r.ornamentNames);
  return out;
}

/** Sums several reward rows (quest steps, an achievement's level or class variants), names merged in order. */
export function mergeCosmetics(rs: CosmeticCounts[]): CosmeticCounts {
  // an older database has no names: keep them undefined so the counts still show « Titre »
  const cat = (k: 'titleNames' | 'emoteNames' | 'ornamentNames') => rs.every((r) => r[k]) ? rs.flatMap((r) => r[k]!) : undefined;
  return {
    titles: Math.max(0, ...rs.map((r) => r.titles)), emotes: Math.max(0, ...rs.map((r) => r.emotes)), ornaments: Math.max(0, ...rs.map((r) => r.ornaments ?? 0)),
    titleNames: cat('titleNames'), emoteNames: cat('emoteNames'), ornamentNames: cat('ornamentNames'),
  };
}

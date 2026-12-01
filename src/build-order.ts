// Order of the community builds on /builds (pure, shared by the page and its tests).
export type BuildSort = 'match' | 'likes' | 'views' | 'recent';
export interface SortableBuild { level: number; likes: number; views: number; updated: string | null }

// Builds the character can wear come first whatever the sort; the chosen sort orders each half.
// "match" then means: closest level, a little popularity (capped so one viral build cannot jump far).
export function sortBuilds<T extends SortableBuild>(builds: T[], level: number, sort: BuildSort): T[] {
  const cmp: Record<BuildSort, (a: T, b: T) => number> = {
    match: (a, b) => (Math.abs(a.level - level) - Math.min(a.likes, 10) * 0.3) - (Math.abs(b.level - level) - Math.min(b.likes, 10) * 0.3),
    likes: (a, b) => b.likes - a.likes || b.views - a.views,
    views: (a, b) => b.views - a.views,
    recent: (a, b) => (b.updated ?? '').localeCompare(a.updated ?? ''),
  };
  const above = (b: T) => (b.level > level ? 1 : 0);
  return [...builds].sort((a, b) => above(a) - above(b) || cmp[sort](a, b));
}

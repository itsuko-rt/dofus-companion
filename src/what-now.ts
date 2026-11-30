// « Que faire maintenant ? » on the home page: the next Dofus to aim for and the dungeons at the character's level.
// Pure and client-safe. Only game data and the character's own progress are used; nothing is scored or guessed.
import type { DofusInfo } from './load.ts';
import type { Status } from './graph.ts';
import type { Dungeon } from './zones-shared.ts';

export interface DofusStep { dofus: DofusInfo; kind: 'quest' | 'ach'; id: number; name: string; category: number; status: Status }

/**
 * The Dofus not obtained yet whose source can be started now (lowest level first); if none can, the lowest-level one.
 * A Dofus with no quest or achievement in the game data (loot, trade, event) is skipped: there is no step to show.
 */
export function nextDofus(dofus: DofusInfo[], done: (id: string) => boolean, status: (id: string) => Status): DofusStep | null {
  const steps = dofus.flatMap((d) => {
    const sources = [
      ...d.quests.map((q) => ({ kind: 'quest' as const, id: q.id, name: q.name, category: q.category })),
      ...d.achievements.map((a) => ({ kind: 'ach' as const, id: a.id, name: a.name, category: a.categoryId })),
    ];
    if (!sources.length || sources.some((s) => done(`${s.kind}:${s.id}`))) return [];
    const withStatus = sources.map((s) => ({ ...s, dofus: d, status: status(`${s.kind}:${s.id}`) }));
    return [withStatus.find((s) => s.status === 'available') ?? withStatus[0]];
  });
  const byLevel = (a: DofusStep, b: DofusStep) => a.dofus.level - b.dofus.level || a.dofus.name.localeCompare(b.dofus.name, 'fr');
  return steps.filter((s) => s.status === 'available').sort(byLevel)[0] ?? steps.sort(byLevel)[0] ?? null;
}

/** Dungeons the character can enter whose suggested level is within `band` of theirs, closest first. */
export function dungeonsNow(dungeons: Dungeon[], level: number, limit = 3, band = 10): Dungeon[] {
  return dungeons
    .filter((d) => d.minLevel <= level && Math.abs(d.optimalLevel - level) <= band)
    .sort((a, b) => Math.abs(a.optimalLevel - level) - Math.abs(b.optimalLevel - level) || a.optimalLevel - b.optimalLevel)
    .slice(0, limit);
}

// Monsters and items named by quest objectives, read back from the objective texts the import renders from the game's
// templates (src/objectives.ts). Only those templates are parsed: free-text objectives ("Trouver le chef…") are ignored.
// The names are then matched exactly against the game's monster and item names; nothing is guessed from partial names.

const MONSTER = [
  /^Vaincre x\d+ (.+?) sur la carte .+ en un seul combat$/,  // template 16
  /^Vaincre x\d+ (.+?) en un seul combat$/,                  // template 6
  /^Vaincre x\d+ (.+)$/,                                     // template 14
  /^Monstre à vaincre : (.+)$/,                              // template 7
  /^Eliminer (.+)\.$/,                                       // template 13
  /^Rapporter \d+ âme de (.+) à .+\.$/,                      // template 12
];
const ITEM = [
  /^Ramener à .+? ?: x\d+ (.+)$/,                            // template 3
  /^Montrer à .+? ?: \d+ (.+)$/,                             // template 2
  /^Utiliser : (.+)$/,                                       // template 8
  /^Fabriquer \d+ (.+) et fermer l'interface$/,              // template 17
];

export function objectiveTargets(objective: string): { monster?: string; item?: string } {
  for (const re of MONSTER) { const m = objective.match(re); if (m) return { monster: m[1].trim() }; }
  for (const re of ITEM) { const m = objective.match(re); if (m) return { item: m[1].trim() }; }
  return {};
}

/** A step's objectives with identical consecutive lines counted once (the game files repeat some, e.g. « Déposer les indices pour Dark Vlad » × 5); the same line further down is a later visit, kept in place. */
export function groupObjectives(objectives: string[]): { text: string; count: number }[] {
  const out: { text: string; count: number }[] = [];
  for (const text of objectives) {
    const last = out.at(-1);
    if (last?.text === text) last.count++; else out.push({ text, count: 1 });
  }
  return out;
}

/** « Où trouver » text for a monster the game places in no zone and no dungeon: its game race says why when it is a
 *  quest monster (spawned for quests, no fixed zone in the files); any other race is named as is, never a guessed place. */
export function unlocatedLabel(race: string | null): string {
  if (race && /^Monstres de quête/.test(race)) return `monstre de quête (${race}), sans zone fixe dans les fichiers du jeu`;
  return race ? `${race}, zone non renseignée` : 'zone non renseignée';
}

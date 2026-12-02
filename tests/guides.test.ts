// Reference pages: built from the imported game DB (skipped without it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deName, slugify } from '../src/site.ts';
import { dataSkip } from './game-data.ts';
import { dofusSlugs, latestDb, mergeDofusByName, type DofusInfo } from '../src/load.ts';

test('slugs: accents, apostrophes, ligatures', () => {
  assert.equal(slugify('Île de Frigost'), 'ile-de-frigost');
  assert.equal(slugify("Royaume d'Amakna"), 'royaume-d-amakna');
  assert.equal(slugify('Dofus Cœur'), 'dofus-coeur');
});

test('deName: « de » elided before a vowel, accented or capital', () => {
  assert.equal(deName('Essai Walk'), 'd’Essai Walk');
  assert.equal(deName('Écaflip'), 'd’Écaflip');
  assert.equal(deName('alchimiste'), 'd’alchimiste');
  assert.equal(deName('Bob'), 'de Bob');
  assert.equal(deName('Hélène'), 'de Hélène'); // shortcut: h kept as « de »
  assert.equal(deName('Yugo'), 'de Yugo');
});

test('Dofus sharing a name: one entry, levels and sources combined, one slug', () => {
  const d = (itemId: number, name: string, level: number, quests: number[], achs: number[]): DofusInfo => ({
    itemId, iconId: null, name, level, levels: [level],
    quests: quests.map((id) => ({ id, name: `Q${id}`, category: 1 })), achievements: achs.map((id) => ({ id, name: `A${id}`, categoryId: 2 })) });
  const merged = mergeDofusByName([d(1, 'Dofus Vulbis', 100, [], []), d(2, 'Dofus Cawotte', 120, [5], []), d(3, 'Dofus Vulbis', 180, [], [9]), d(4, 'Dofus Vulbis', 180, [], [9])]);
  assert.deepEqual(merged.map((x) => [x.itemId, x.name, x.level, x.levels]), [[1, 'Dofus Vulbis', 100, [100, 180]], [2, 'Dofus Cawotte', 120, [120]]]);
  assert.deepEqual(merged[0].achievements.map((a) => a.id), [9]);
  const slugs = dofusSlugs([{ itemId: 1, name: 'Dofus Vulbis' }, { itemId: 3, name: 'Dofus Vulbis' }, { itemId: 7, name: 'Dofus Cœur' }, { itemId: 8, name: 'Dofus Coeur' }]);
  assert.deepEqual([...slugs.values()], ['vulbis', 'vulbis', 'coeur-7', 'coeur-8']); // same name: same slug; different names alike: id appended
});

const skip = dataSkip(latestDb());
test('real data: unique region and Dofus slugs, playable quest order, Dofus chains', { skip }, async () => {
  const { guideContext, regions, regionQuests, dofusSlugs, dofusChain } = await import('../src/guides-data.ts');
  const c = guideContext()!;
  const rs = regions(c);
  assert.equal(new Set(rs.map((r) => r.slug)).size, rs.length);
  assert.ok(rs.some((r) => r.slug === 'incarnam'));
  const slugs = [...dofusSlugs(c.dofus).values()];
  assert.equal(new Set(slugs).size, slugs.length, `duplicate Dofus slugs: ${slugs.join(',')}`);
  // in Incarnam every quest comes after its prerequisites from the same region
  const qs = regionQuests(c, 19);
  const pos = new Map(qs.map((q, i) => [`quest:${q.id}`, i]));
  for (const [i, q] of qs.entries()) for (const r of q.requires) if (pos.has(r.id)) assert.ok(pos.get(r.id)! < i, `${r.name} after ${q.name}`);
  // the game's same-name items (two Cacao, two Sylvestre, two Vulbis) are one Dofus each
  assert.equal(new Set(c.dofus.map((d) => d.name)).size, c.dofus.length);
  assert.deepEqual(c.dofus.find((d) => d.name === 'Dofus Vulbis')!.levels, [100, 180]);
  assert.ok(c.dofus.find((d) => d.name === 'Dofus Sylvestre')!.achievements.some((a) => a.id === 7761));
  const emeraude = c.dofus.find((d) => /meraude/.test(d.name))!;
  assert.ok(dofusChain(c, emeraude)[0].steps.length > 1);
});

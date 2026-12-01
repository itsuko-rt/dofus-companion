// Encyclopaedia, atelier, drop odds and companion guides: pure logic with fixtures, then checks on the real game DB.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS_PER_PAGE, MONSTER_LEVEL_CAP, dropOdds, encyHref, itemFilterQuery, monsterFilterQuery, parseItemFilter, parseMonsterFilter } from '../src/encyclopedia-shared.ts';
import { expand, formatLines, parseLines, type RecipeRow } from '../src/atelier-shared.ts';
import { nextStep, startStep } from '../src/companion-shared.ts';
import { dataSkip } from './game-data.ts';
import { latestDb } from '../src/load.ts';

const db = latestDb();
const skip = dataSkip(db);

test('drop odds: exact probability, checked by hand', () => {
  // 1 % per fight: P(≥1 in 100) = 1 − 0.99^100 = 0.633967…; 50 % after ln(0.5)/ln(0.99) = 68.97 → 69 fights
  const o = dropOdds(1, 100);
  assert.ok(Math.abs(o.atLeastOne - 0.6339676587) < 1e-9);
  assert.equal(o.expected, 1);
  assert.equal(o.for50, 69);
  assert.equal(o.for90, 230); // ln(0.1)/ln(0.99) = 229.1
  assert.deepEqual([dropOdds(0, 50).atLeastOne, dropOdds(0, 50).for90], [0, null]); // rate 0: never
  assert.deepEqual([dropOdds(100, 1).atLeastOne, dropOdds(100, 1).for99], [1, 1]);
  assert.equal(dropOdds(150, 3).atLeastOne, 1); // clamped
  assert.equal(dropOdds(50, 0).atLeastOne, 0);
});

test('atelier: totals with and without sub-crafts, done lines, uncraftable items, cycles', () => {
  const r = (id: number, ingredients: [number, number][]): RecipeRow => ({ id, name: `#${id}`, job: 'Forgeron', level: 1, ingredients });
  // sword (1) = 2 planks (2) + 3 ore (10); plank (2) = 4 wood (11)
  const recipes = new Map([[1, r(1, [[2, 2], [10, 3]])], [2, r(2, [[11, 4]])]]);
  assert.deepEqual(expand([{ id: 1, qty: 2 }], recipes, false), { resources: [{ id: 10, qty: 6 }, { id: 2, qty: 4 }], intermediates: [], uncraftable: [] });
  assert.deepEqual(expand([{ id: 1, qty: 2 }], recipes, true), { resources: [{ id: 11, qty: 16 }, { id: 10, qty: 6 }], intermediates: [{ id: 2, qty: 4 }], uncraftable: [] });
  assert.deepEqual(expand([{ id: 1, qty: 2, done: true }, { id: 99, qty: 5 }], recipes, true), { resources: [{ id: 99, qty: 5 }], intermediates: [], uncraftable: [99] });
  // a malformed cycle (a needs b, b needs a) stops instead of looping forever
  const cyclic = new Map([[20, r(20, [[21, 1]])], [21, r(21, [[20, 1]])]]);
  assert.deepEqual(expand([{ id: 20, qty: 1 }], cyclic, true), { resources: [{ id: 20, qty: 1 }], intermediates: [{ id: 21, qty: 1 }], uncraftable: [] });
});

test('atelier: lines from a URL are validated and merged', () => {
  assert.deepEqual(parseLines('8463:2,44:10,8463:1,x:3,5:0,6:-2,7:999999999'), [{ id: 8463, qty: 3 }, { id: 44, qty: 10 }]);
  assert.equal(formatLines([{ id: 1, qty: 2 }, { id: 3, qty: 1, done: true }]), '1:2');
  assert.deepEqual(parseLines(''), []);
});

test('companion: where a guide opens and where "finished" goes next', () => {
  const steps = [{ id: 'quest:1' }, { id: 'quest:2' }, { id: 'quest:3' }];
  const done = (ids: string[]) => (id: string) => ids.includes(id);
  assert.equal(startStep(steps, null, done(['quest:1'])), 1);   // first not done
  assert.equal(startStep(steps, 2, done([])), 2);               // saved position wins
  assert.equal(startStep(steps, 7, done([])), 0);               // invalid saved position ignored
  assert.equal(startStep(steps, null, done(['quest:1', 'quest:2', 'quest:3'])), 2); // all done: last
  assert.equal(startStep([], null, done([])), 0);
  assert.equal(nextStep(steps, 0, done(['quest:2'])), 2);       // skips what is already done
  assert.equal(nextStep(steps, 2, done([])), 2);                // stays on the last
});

test('encyclopaedia: sheet URLs', () => {
  assert.equal(encyHref('monster', 101, 'Bouftou'), '/encyclopedie/monstre/101-bouftou');
  assert.equal(encyHref('item', 8463, 'Abracaska Ancestral'), '/encyclopedie/objet/8463-abracaska-ancestral');
});

test('real data: encyclopaedia sitemaps list every named item, monster and set once, each under the 50,000-URL limit', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  const { DatabaseSync } = await import('node:sqlite');
  const raw = new DatabaseSync(db!, { readOnly: true });
  const table = { item: 'item', monster: 'monster', set: 'item_set' } as const;
  try {
    for (const [id, kind] of Object.entries(E.ENCY_SITEMAPS)) {
      const hrefs = E.sheetHrefs(db!, kind);
      const named = (raw.prepare(`SELECT COUNT(*) c FROM ${table[kind as keyof typeof table]} WHERE name IS NOT NULL`).get() as { c: number }).c;
      assert.equal(hrefs.length, named, id);
      assert.ok(hrefs.length > 0 && hrefs.length <= 50_000, id);
      assert.equal(new Set(hrefs).size, hrefs.length, `${id}: duplicate URL`);
      assert.ok(hrefs.every((h) => /^\/encyclopedie\/(objet|monstre|panoplie)\/\d+-[a-z0-9-]+$/.test(h)), id);
    }
  } finally { raw.close(); }
});

test('real data: search, monster, item, dungeon, zone and set sheets agree with each other', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  // the regular Bouftou comes before the summons and Dopeul variants of the same name
  const bouftou = E.searchEncyclopedia(db!, 'bouftou', ['monster']).filter((h) => h.name === 'Bouftou');
  assert.equal(bouftou[0].id, 101);
  assert.ok(E.searchEncyclopedia(db!, 'BOUFTOU royal').some((h) => h.kind === 'dungeon' && h.name === 'Cour du Bouftou Royal'));
  assert.deepEqual(E.searchEncyclopedia(db!, 'b'), []);

  const m = E.loadMonster(db!, 101)!;
  assert.equal(m.name, 'Bouftou');
  assert.ok(m.zones.some((z) => z.name === 'Coin des Bouftous'));
  assert.ok(m.drops.length > 0 && m.drops.every((d) => d.rates.every((x) => x >= 0 && x <= 100)));
  // every drop on the monster sheet lists the monster back on the item sheet
  for (const d of m.drops.slice(0, 5)) assert.ok(E.loadItem(db!, d.item.id)!.droppedBy.some((x) => x.monster.id === 101), d.item.name);

  // recipe ↔ "sert à fabriquer" both ways
  const hat = E.loadItem(db!, 8463)!;
  assert.equal(hat.set?.name, 'Panoplie Ancestrale');
  for (const g of hat.recipe!.ingredients) assert.ok(E.loadItem(db!, g.id)!.usedIn.some((u) => u.id === 8463), g.name);

  const court = E.loadDungeon(db!, 1)!;
  assert.deepEqual(court.bosses.map((b) => b.name), ['Bouftou Royal']);
  assert.deepEqual(court.keys.map((k) => k.name), ['Clef de la Cour du Bouftou Royal']);
  assert.ok(E.loadItem(db!, court.keys[0].id)!.opens.some((d) => d.id === 1)); // the key's sheet says what it opens
  assert.ok(court.achievements.length > 0 && court.achievements.every((a) => a.href.startsWith('/progression/succes?c=') && a.href.includes(`&a=${a.id}`)));

  const zone = E.loadZone(db!, m.zones.find((z) => z.name === 'Coin des Bouftous')!.id)!;
  assert.ok(zone.monsters.some((x) => x.id === 101));

  const set = E.loadSet(db!, 1)!;
  assert.equal(set.name, 'Panoplie du Bouftou');
  assert.equal(set.items.length, 8);
  assert.ok(set.bonuses.every((b) => b.count >= 2 && b.count <= set.items.length)); // a bonus needs at least 2 items worn
  assert.equal(E.loadMonster(db!, 999999999), null);
});

test('real data: archmonster checklist reads race, levels, zones and the soul quest step', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  const list = E.loadArchmonsters(db!);
  assert.ok(list.length > 200);
  assert.ok(list.every((a) => a.href.startsWith('/encyclopedie/monstre/') && a.zones.every((z) => z.name)));
  assert.equal(new Set(list.map((a) => a.id)).size, list.length);
  // « Rapporter 1 âme de Ratlbol l'Aigri » is an objective of a step of « L'éternelle moisson »
  const r = list.find((a) => a.name === "Ratlbol l'Aigri")!;
  assert.equal(r.quest?.name, "L'éternelle moisson");
  assert.ok((r.quest!.step ?? 0) >= 1 && r.quest!.href.includes('#quest:439'));
  assert.equal(E.loadMonster(db!, r.id)!.race, 'Archimonstres');
  // a regular monster (Bouftou Royal is a soul of the same quest, but not an archmonster) stays out
  assert.ok(!list.some((a) => a.name === 'Bouftou Royal'));
});

test('item list: the URL filter is clamped, ordered and round-trips without its defaults', () => {
  assert.deepEqual(parseItemFilter({}), { type: null, min: 1, max: 200, page: 1 });
  assert.deepEqual(parseItemFilter({ type: '9', min: '120', max: '40', page: '3' }), { type: 9, min: 40, max: 120, page: 3 });
  assert.deepEqual(parseItemFilter({ type: 'x', min: '-5', max: '999', page: '0' }), { type: null, min: 1, max: 200, page: 1 });
  assert.deepEqual(parseItemFilter({ type: ['16', '9'] }).type, 16);
  assert.equal(itemFilterQuery(parseItemFilter({})), '');
  assert.equal(itemFilterQuery({ type: 9, min: 50, max: 200, page: 2 }), '?type=9&min=50&page=2');
});

test('real data: item list filters by game type and level, one page at a time', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  const all = E.loadItemList(db!, parseItemFilter({}));
  assert.ok(all.total > 15000 && all.items.length === ITEMS_PER_PAGE);
  const hidden = all.types.find((t) => t.name === 'Objet invisible')!; // left out of « all types », shown when chosen
  assert.ok(all.items.every((i) => i.type !== 'Objet invisible'));
  assert.equal(E.loadItemList(db!, parseItemFilter({ type: String(hidden.id) })).total, hidden.n);
  const ring = all.types.find((t) => t.name === 'Anneau')!;
  const rings = E.loadItemList(db!, parseItemFilter({ type: String(ring.id), min: '50', max: '60' }));
  assert.ok(rings.total > 0 && rings.total < ring.n);
  assert.ok(rings.items.every((i) => i.type === 'Anneau' && i.level >= 50 && i.level <= 60 && i.href.startsWith('/encyclopedie/objet/')));
  assert.ok(rings.items.every((i, n, l) => n === 0 || l[n - 1].level <= i.level));
  const p2 = E.loadItemList(db!, parseItemFilter({ page: '2' }));
  assert.notEqual(p2.items[0].id, all.items[0].id);
  assert.equal(E.loadItemList(db!, parseItemFilter({ page: '9999' })).items.length, 0);
});

test('monster list: the URL filter is clamped, has no upper level by default and round-trips', () => {
  assert.deepEqual(parseMonsterFilter({}), { race: null, min: 1, max: null, page: 1 });
  assert.deepEqual(parseMonsterFilter({ race: ' Tofus ', min: '120', max: '40', page: '2' }), { race: 'Tofus', min: 40, max: 120, page: 2 });
  assert.deepEqual(parseMonsterFilter({ race: '', min: 'x', max: '99999', page: '-1' }), { race: null, min: 1, max: MONSTER_LEVEL_CAP, page: 1 });
  assert.equal(parseMonsterFilter({ min: '300' }).max, null);
  assert.equal(monsterFilterQuery(parseMonsterFilter({})), '');
  assert.equal(monsterFilterQuery({ race: 'Bouftous', min: 1, max: 50, page: 3 }), '?race=Bouftous&max=50&page=3');
});

test('real data: monster list filters by race and grade level, quest monsters only when their race is chosen', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  const all = E.loadMonsterList(db!, parseMonsterFilter({}));
  assert.ok(all.total > 500 && all.monsters.length === ITEMS_PER_PAGE);
  assert.ok(all.monsters.every((m) => m.race && !/^(Archimonstres|Monstres de quête|Invocations)/.test(m.race)));
  assert.ok(all.monsters.every((m, n, l) => n === 0 || (l[n - 1].lo ?? 0) <= (m.lo ?? 0)));
  const quest = all.races.find((r) => r.name === 'Monstres de quête')!;
  assert.equal(quest.regular, false);
  assert.equal(E.loadMonsterList(db!, parseMonsterFilter({ race: quest.name })).total, quest.n);
  const tofus = E.loadMonsterList(db!, parseMonsterFilter({ race: 'Tofus', min: '1', max: '30' }));
  assert.ok(tofus.total > 0 && tofus.monsters.every((m) => m.race === 'Tofus' && m.lo! <= 30 && m.href.startsWith('/encyclopedie/monstre/')));
  assert.ok(E.loadMonsterList(db!, parseMonsterFilter({ min: '201' })).total > 0); // grades past 200 exist
  assert.equal(E.loadMonsterList(db!, parseMonsterFilter({ race: 'Race inconnue' })).total, 0);
});

test('wanted posters: a quest name and its target share one key', async () => {
  const { wantedKey } = await import('../src/encyclopedia.ts');
  assert.equal(wantedKey('On recherche le Docteur Eggob'), wantedKey('Docteur Eggob'));
  assert.equal(wantedKey("On recherche Fouduglen l'écureuil"), wantedKey("Fouduglen l'Écureuil"));
  assert.equal(wantedKey("On recherche l'Hyperscampe"), 'hyperscampe');
  assert.equal(wantedKey('On recherche le Guerrier du K.O'), wantedKey('Guerrier du K.O.'));
  assert.notEqual(wantedKey('On recherche les Guman'), wantedKey('Ambi Guman')); // one quest for two targets: left unlinked
});

test('real data: wanted-poster checklist reads the series, levels, zones and the « On recherche » quest', { skip }, async () => {
  const E = await import('../src/encyclopedia.ts');
  const list = E.loadWanted(db!);
  assert.ok(list.length > 80);
  assert.equal(new Set(list.map((a) => a.id)).size, list.length);
  assert.ok(list.every((a) => a.group?.startsWith('Avis de recherche') && a.href.startsWith('/encyclopedie/monstre/') && a.zones.every((z) => z.name)));
  assert.ok(new Set(list.map((a) => a.group)).size >= 4);
  const q = list.find((a) => a.name === 'Qil Bil')!;
  assert.equal(q.quest?.name, 'On recherche Qil Bil');
  assert.ok(q.quest!.href.includes('#quest:32') && q.quest!.step === undefined);
  assert.equal(list.find((a) => a.name === 'Docteur Eggob')?.quest?.name, 'On recherche le Docteur Eggob');
  assert.ok(!list.some((a) => a.name === "Ratlbol l'Aigri")); // an archmonster stays out
});

test('real data: atelier totals follow the game recipes', { skip }, async () => {
  const { computeAtelier } = await import('../src/atelier.ts');
  const E = await import('../src/encyclopedia.ts');
  const hat = E.loadItem(db!, 8463)!;
  const flat = computeAtelier(db!, [{ id: 8463, qty: 2 }], false);
  assert.deepEqual(flat.resources.map((r) => [r.id, r.qty]).sort(), hat.recipe!.ingredients.map((g) => [g.id, g.qty * 2]).sort());
  assert.equal(flat.items[0].craftable, true);
  const deep = computeAtelier(db!, [{ id: 8463, qty: 2 }], true);
  assert.ok(deep.resources.every((r) => r.source.kind !== 'crafted' || !deep.intermediates.some((i) => i.id === r.id)));
});

test('real data: companion guides come from the Dofus quest chains', { skip }, async () => {
  const { listGuides, loadGuide } = await import('../src/companion.ts');
  const list = listGuides();
  assert.ok(list.length > 10);
  const g = loadGuide('argente')!;
  assert.equal(g.name, 'Dofus Argenté');
  const steps = g.routes[0].steps;
  assert.ok(steps.length > 50);
  assert.ok(steps.every((s) => /^(quest|ach):\d+$/.test(s.id) && s.href.startsWith('/progression/')));
  assert.ok(steps.some((s) => s.parts.some((p) => p.objectives.length > 0)));
  assert.equal(loadGuide('pas-un-dofus'), null);
});

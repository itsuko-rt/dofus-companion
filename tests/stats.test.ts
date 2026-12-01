import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { computeBuild, isMetaEffect, itemEffectText, type Item, type ItemEffect, type ItemSet } from '../src/stats.ts';
import { latestDb, loadItems } from '../src/load.ts';
import { loadItem } from '../src/encyclopedia.ts';

const fx = (characteristic: number | null, max: number, sign = 1, text = 'x'): ItemEffect =>
  ({ actionId: 0, min: max, max, text, characteristic, sign });
const kw = new Map([[1, 'actionPoints'], [11, 'vitality'], [15, 'intelligence'], [10, 'strength'], [44, 'initiative'], [19, 'range']]);
const item = (id: number, effects: ItemEffect[], setId: number | null = null): Item =>
  ({ id, name: `I${id}`, typeId: 1, typeName: 'Chapeau', level: 100, setId, effects });

test('adds items at max roll, maluses, base AP/MP, points, scrolls and exos', () => {
  const items = new Map([
    [1, item(1, [fx(11, 150), fx(15, 50), fx(44, 200, -1)])],
    [2, item(2, [fx(1, 1), fx(15, 40)])],
  ]);
  const s = computeBuild({ level: 200, items: [1, 2, 99, { id: 5, type: 'mount' }],
    characteristics: { intelligence: 398 }, scrolls: { intelligence: 100, vitality: 100 }, exos: { ap: true, range: true } },
  items, new Map(), kw);
  assert.equal(s.totals.actionPoints, 7 + 1 + 1);
  assert.equal(s.totals.movementPoints, 3);
  assert.equal(s.totals.vitality, 150 + 100);
  assert.equal(s.totals.intelligence, 50 + 40 + 398 + 100);
  assert.equal(s.totals.initiative, -200);
  assert.equal(s.totals.range, 1);
  assert.deepEqual(s.missing, [99]);
  assert.deepEqual(s.elements, ['Feu']);
  assert.equal(computeBuild({ level: 50, items: [] }, items, new Map(), kw).totals.actionPoints, 6);
});

test('set bonus uses bonuses[pieces - 1]', () => {
  const set: ItemSet = { id: 7, name: 'Bouftou', itemIds: [1, 2, 3], bonuses: [[], [fx(10, 10)], [fx(10, 30)]] };
  const items = new Map([[1, item(1, [], 7)], [2, item(2, [], 7)]]);
  const s = computeBuild({ level: 10, items: [1, 2] }, items, new Map([[7, set]]), kw);
  assert.equal(s.totals.strength, 10);
  assert.equal(s.sets[0].pieces, 2);
});

test('multi-element and meta effects', () => {
  const items = new Map([[1, item(1, [fx(15, 100), fx(10, 80)])]]);
  assert.deepEqual(computeBuild({ level: 100, items: [1] }, items, new Map(), kw).elements, ['Feu', 'Terre']);
  // uniform scrolls must not turn a single-element build into a multi-element one
  const scrolls = { strength: 100, intelligence: 100, chance: 100, agility: 100 };
  assert.deepEqual(computeBuild({ level: 60, items: [], characteristics: { agility: 150 }, scrolls }, items, new Map(), kw).elements, ['Air']);
  assert.ok(isMetaEffect(fx(null, 0, 1, 'Échangeable : 0')));
  assert.ok(!isMetaEffect(fx(11, 10, 1, '10 Vitalité')));
});

const db = latestDb();
test('real data: a Fashionista Cra build resolves every item', { skip: db ? false : 'run `npm run import` first' }, () => {
  // items of "Ocra full inte 200" (fashionista-build, 2026-11-19)
  const ids = [23272, 18663, 19586, 13583, 19589, 14062, 13584, 7754, 694, 8666, 739, 13659, 6981, 7711];
  const { items, sets, keywords } = loadItems(db!, ids);
  const s = computeBuild({ level: 200, items: ids, characteristics: { intelligence: 398, agility: 3 }, exos: { ap: true, mp: true } }, items, sets, keywords);
  assert.deepEqual(s.missing, []);
  assert.ok(s.totals.actionPoints >= 9);
  assert.ok(s.elements.includes('Feu'));
});

test('item effect text: a template field the item does not fill is unknown, a field only a copy has is hidden', () => {
  const e = (text: string | null, min: number, max = min) => itemEffectText({ text, min, max });
  assert.equal(e('Titre : 0', 368), 'Titre : ?');                 // title id in the dice, template reads another field
  assert.equal(e('Affronte : 0 (grade 5)', 5), 'Affronte : ? (grade 5)');
  assert.equal(e('Reçu le : 0', 0), null);                        // date of a copy
  assert.equal(e('0 ()', 0), null);
  assert.equal(e('10 Vitalité', 10), '10 Vitalité');
  assert.equal(e('-20 Puissance', -20), '-20 Puissance');
  assert.equal(e('Gagne 10 points', 10), 'Gagne 10 points');
  assert.equal(e(null, 3), null);
  assert.ok(isMetaEffect(fx(null, 0, 1, 'Compatible avec : 0')));
  assert.ok(!isMetaEffect(fx(null, 368, 1, 'Titre : 0')));
});

test('real data: only the known placeholder templates lose their « 0 », and titles and emotes are named', { skip: db ? false : 'run `npm run import` first' }, () => {
  // actions whose template field is not filled in an item's static data (templates checked in effectsdata, 3.7.14.18);
  // titles (724) and emotes (10) are resolved at import from titlesdata / emoticonsdata, so they no longer change here
  const PLACEHOLDER_ACTIONS = new Set([193, 620, 621, 623, 805, 810, 983, 1179, 1185, 2833, 3185]);
  const g = new DatabaseSync(db!, { readOnly: true });
  const lists = [
    ...(g.prepare('SELECT effects FROM item').all() as { effects: string }[]).map((r) => JSON.parse(r.effects) as ItemEffect[]),
    ...(g.prepare('SELECT bonuses FROM item_set').all() as { bonuses: string }[]).flatMap((r) => JSON.parse(r.bonuses) as ItemEffect[][]),
  ];
  g.close();
  const changed = new Set(lists.flat().filter((x) => x.text && itemEffectText(x) !== x.text).map((x) => x.actionId));
  assert.ok(changed.size > 0);
  assert.deepEqual([...changed].filter((a) => !PLACEHOLDER_ACTIONS.has(a)), []);
  // title 368 and emote 16 really are named « ... » and « . . . . . » in the game's French text
  assert.deepEqual(loadItem(db!, 29230)?.effects, ['Titre : ...', 'Lié au personnage']);
  assert.deepEqual(loadItem(db!, 19296)?.effects, ['Attitude . . . . .', 'Lié au personnage']);
});

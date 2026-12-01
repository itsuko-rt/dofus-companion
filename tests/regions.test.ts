import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Graph, type NodeInput } from '../src/graph.ts';
import { regionSummaries, regionLayout, nextSteps, isRecommended, regionOutline, completionLabel } from '../src/regions.ts';
import type { Progress } from '../src/criteria.ts';

const q = (id: number, criterion: string, category: number, level: number): NodeInput =>
  ({ id: `quest:${id}`, kind: 'quest', refId: id, label: `Q${id}`, criterion, category, level });
const prog = (level: number, done: string[] = []): Progress => ({ level, done: new Set(done), active: new Set() });

// region 1: chain 1 → 2 → (3|4) → 5, single 6; region 2: 7 needs 2 (external); Almanax 31: 8
const g = new Graph([
  q(1, '', 1, 2), q(2, 'Qf=1', 1, 4), q(3, '', 1, 5), q(4, '', 1, 5), q(5, 'Qf=2&(Qf=3|Qf=4)', 1, 8), q(6, '', 1, 6),
  q(7, 'Qf=2', 2, 30), q(8, '', 31, 1),
]);
const cats = [{ id: 1, name: 'Incarnam' }, { id: 2, name: 'Astrub' }, { id: 31, name: 'Almanax' }];

test('regions sorted by median level, side content last, with progress', () => {
  const p = prog(5, ['quest:1']);
  const r = regionSummaries(g, cats, (id) => g.status(id, p));
  assert.deepEqual(r.map((x) => x.name), ['Incarnam', 'Astrub', 'Almanax']);
  assert.deepEqual([r[0].total, r[0].done, r[0].levelMin, r[0].levelMax], [6, 1, 2, 8]);
  assert.ok(isRecommended(r[0], 5));
  assert.ok(!isRecommended(r[2], 5)); // Almanax is never "recommended"
});

test('region outline: same order and groups as the summaries, slugs over all categories, no counts', () => {
  const withEmpty = [...cats, { id: 5, name: 'Incarnam' }]; // no quest: not listed, but its slug is still reserved
  const o = regionOutline(g, [{ id: 5, name: 'Incarnam' }, ...cats]);
  assert.deepEqual(o.map((x) => [x.name, x.group, x.slug]), [['Incarnam', 'regions', 'incarnam-1'], ['Astrub', 'special', 'astrub'] /* id 2 is Temples in the game */, ['Almanax', 'side', 'almanax']]);
  assert.deepEqual([o[0].levelMin, o[0].levelMax], [2, 8]);
  assert.ok(!('done' in o[0]));
  assert.equal(regionOutline(g, withEmpty)[0].slug, 'incarnam');
});

test('a questline category (Krosmoz, alignment) is never a recommended region, a divine dimension can be', () => {
  const base = { total: 10, done: 0, available: 3, levelMin: 1, levelMax: 200, levelMedian: 60, levelLow: 40, levelHigh: 80, availableLevels: [55], side: false };
  assert.ok(!isRecommended({ ...base, id: 23, name: 'Krosmoz', group: 'special' }, 60));
  assert.ok(!isRecommended({ ...base, id: 9, name: 'Alignement Bonta', group: 'alignment' }, 60));
  assert.ok(isRecommended({ ...base, id: 34, name: 'Enutrosor', group: 'divine' }, 60));
  assert.ok(isRecommended({ ...base, id: 1, name: 'Incarnam', group: 'regions' }, 60));
});

test('recommended: the middle half of the quest levels must cover the character, not the full min–max range', () => {
  // Frigost-like: one level-1 quest among many 120–190 ones
  const frigost = { id: 27, name: 'Île de Frigost', group: 'regions' as const, total: 9, done: 0, available: 1,
    levelMin: 1, levelMax: 200, levelMedian: 170, levelLow: 120, levelHigh: 190, availableLevels: [1, 120, 190], side: false };
  assert.ok(!isRecommended(frigost, 1));
  assert.ok(!isRecommended(frigost, 114)); // 120 > 114 + 5
  assert.ok(isRecommended(frigost, 115));
  assert.ok(isRecommended(frigost, 200)); // 200 <= 190 + 10
  assert.ok(!isRecommended({ ...frigost, levelHigh: 180 }, 200));
  assert.ok(!isRecommended({ ...frigost, available: 0, availableLevels: [] }, 150)); // nothing doable
  // and a quest the character can start must be near its level, 30 below to 10 above
  const valonia = { ...frigost, id: 33, name: 'Archipel de Valonia', levelLow: 50, levelHigh: 200, availableLevels: [50] };
  assert.ok(isRecommended(valonia, 60));
  assert.ok(isRecommended(valonia, 80)); // 50 >= 80 - 30
  assert.ok(!isRecommended(valonia, 81));
  assert.ok(!isRecommended(valonia, 120));
  assert.ok(!isRecommended({ ...valonia, availableLevels: [61] }, 50)); // 61 > 50 + 10
  assert.ok(isRecommended({ ...valonia, availableLevels: [50, 200] }, 200));
  // quartiles from the summary: levels 1, 120, 150, 170, 190 → low 120, high 170
  const fg = new Graph([q(1, '', 27, 1), q(2, '', 27, 120), q(3, '', 27, 150), q(4, '', 27, 170), q(5, '', 27, 190)]);
  const [r] = regionSummaries(fg, [{ id: 27, name: 'Île de Frigost' }], () => 'available');
  assert.deepEqual([r.levelMin, r.levelLow, r.levelMedian, r.levelHigh, r.levelMax], [1, 120, 150, 170, 190]);
  assert.deepEqual(regionSummaries(fg, [{ id: 27, name: 'Île de Frigost' }], (id) => (id === 'quest:3' ? 'available' : 'locked'))[0].availableLevels, [150]);
});

test('region layout: linked chain with gate, singles apart, external prerequisites', () => {
  const l = regionLayout(g, 1);
  for (const id of ['quest:1', 'quest:2', 'quest:3', 'quest:4', 'quest:5']) assert.ok(l.linked.has(id), id);
  assert.deepEqual(l.singles.map((n) => n.id), ['quest:6']);
  assert.ok([...l.linked].some((id) => id.startsWith('gate:')));
  const astrub = regionLayout(g, 2);
  assert.deepEqual(astrub.singles.map((n) => n.id), ['quest:7']);
  assert.deepEqual(astrub.external.get('quest:7')?.map((n) => n.id), ['quest:2']);
});

test('next steps: available now, and "do X to unlock Y"', () => {
  const p = prog(5, ['quest:1']);
  const s = nextSteps(g, (id) => g.status(id, p), p);
  assert.ok(s.now.some((x) => x.node.id === 'quest:2'));
  assert.ok(!s.now.some((x) => x.node.id === 'quest:8')); // Almanax excluded
  assert.deepEqual(s.soon, []); // quest 7 is level 30 (> level + 10): not suggested yet; at level 25 it is
  const p25 = prog(25, ['quest:1']);
  const s25 = nextSteps(g, (id) => g.status(id, p25), p25);
  assert.deepEqual(s25.soon.map((x) => [x.node.id, x.missing?.via.id]), [['quest:7', 'quest:2']]);
});

test('completionLabel: a few quests done never read as 0 %, one left never as 100 %', () => {
  assert.equal(completionLabel(0, 1302), '0 %');
  assert.equal(completionLabel(3, 1302), '< 1 %');
  assert.equal(completionLabel(651, 1302), '50 %');
  assert.equal(completionLabel(1301, 1302), '> 99 %');
  assert.equal(completionLabel(1302, 1302), '100 %');
  assert.equal(completionLabel(0, 0), '0 %');
});

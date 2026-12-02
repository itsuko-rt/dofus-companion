import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Graph, type NodeInput } from '../src/graph.ts';
import { focusView } from '../src/views.ts';

const q = (id: number, criterion: string, category = 1): NodeInput =>
  ({ id: `quest:${id}`, kind: 'quest', refId: id, label: `Q${id}`, criterion, category });

const g = new Graph([
  q(1, '', 2), q(2, 'Qf=1'), q(3, 'Qf=2&(Qf=7|Qf=8)'), q(4, 'Qf=3'), q(7, '', 2), q(8, '', 2), q(9, 'Qf=4', 3),
]);

test('focus view: all ancestors and direct unlocks only', () => {
  const v = focusView(g, 'quest:3');
  const quests = [...v.nodes].filter((n) => n.startsWith('quest:')).sort();
  assert.deepEqual(quests, ['quest:1', 'quest:2', 'quest:3', 'quest:4', 'quest:7', 'quest:8']);
  assert.ok(!v.nodes.has('quest:9'));
});

test('focus view: shows the exclusive alternative with its exclusion edge, not quests that only ask « not in progress »', () => {
  const t = new Graph([q(1, ''), q(5, 'Qf=1&Qf!6'), q(6, 'Qf=1&Qf!5'), q(7, 'Qa!5')]);
  const v = focusView(t, 'quest:5');
  assert.deepEqual([...v.nodes].sort(), ['quest:1', 'quest:5', 'quest:6']);
  assert.ok(v.edges.some((e) => e.kind === 'excludes' && e.from === 'quest:6' && e.to === 'quest:5'));
});

import { connected, prerequisitesToComplete, validateGraph } from '../src/views.ts';
import { packLayout } from '../src/layout.ts';

test('complete with prerequisites: whole chain upstream, one alternative per choice', () => {
  assert.deepEqual(prerequisitesToComplete(g, 'quest:4', new Set()).sort(), ['quest:1', 'quest:2', 'quest:3', 'quest:7']);
  // an alternative already done is kept, the other is not added
  assert.deepEqual(prerequisitesToComplete(g, 'quest:4', new Set(['quest:8'])).sort(), ['quest:1', 'quest:2', 'quest:3']);
  assert.deepEqual(prerequisitesToComplete(g, 'quest:1', new Set()), []);
});

import { wayToComplete } from '../src/views.ts';

test('complete with prerequisites: the player picks the branch of a « OU » choice', () => {
  const gate = 'gate:quest-3:0';
  // the open choice is listed with its options, first option picked by default
  assert.deepEqual(wayToComplete(g, 'quest:4', new Set()).choices, [{ gate, options: ['quest:7', 'quest:8'], picked: 'quest:7' }]);
  const picked = wayToComplete(g, 'quest:4', new Set(), new Map([[gate, 'quest:8']]));
  assert.deepEqual(picked.ids.sort(), ['quest:1', 'quest:2', 'quest:3', 'quest:8']);
  assert.equal(picked.choices[0].picked, 'quest:8');
  // a pick that is not one of the options falls back to the first; a choice already settled is not offered
  assert.deepEqual(prerequisitesToComplete(g, 'quest:4', new Set(), new Map([[gate, 'quest:9']])).sort(), ['quest:1', 'quest:2', 'quest:3', 'quest:7']);
  assert.deepEqual(wayToComplete(g, 'quest:4', new Set(['quest:7'])).choices, []);
});

import { nextOnTheWay } from '../src/views.ts';

test('next on the way: available prerequisites of a locked quest, remaining count, OR choice flagged', () => {
  const done = new Set<string>();
  const st = (id: string) => g.status(id, { level: 200, done, active: new Set() });
  // quest 4 needs 3, which needs 2 (needs 1) and 7 or 8: 1 and 7 are open now
  assert.deepEqual(nextOnTheWay(g, 'quest:4', done, st), { ready: ['quest:1', 'quest:7'], remaining: 4, choice: true });
  // quest 2 only needs 1: no choice on the way
  assert.deepEqual(nextOnTheWay(g, 'quest:2', done, st), { ready: ['quest:1'], remaining: 1, choice: false });
  const later = new Set(['quest:1', 'quest:2', 'quest:8']);
  const st2 = (id: string) => g.status(id, { level: 200, done: later, active: new Set() });
  assert.deepEqual(nextOnTheWay(g, 'quest:4', later, st2), { ready: ['quest:3'], remaining: 1, choice: true });
});

test('selection highlight: ancestors and descendants along view edges', () => {
  const edges = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'x', to: 'c' }, { from: 'c', to: 'd' }];
  const r = connected(edges, 'b');
  assert.deepEqual([...r.up], ['a']);
  assert.deepEqual([...r.down].sort(), ['c', 'd']);
});

test('graph validation: missing references and cycles', () => {
  const bad = new Graph([q(1, 'Qf=2'), q(2, 'Qf=1'), q(3, 'Qf=99&Qf!98')]);
  const v = validateGraph(bad);
  assert.deepEqual(v.missing, ['quest:98', 'quest:99']);
  assert.equal(v.cycles.length, 1);
  assert.deepEqual(validateGraph(g), { missing: [], cycles: [] });
});

test('packed layout: chains framed apart, no overlap, standalone quests grouped, collapse', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 's1', 's2'];
  const edges = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'd', to: 'e' }];
  const lvl: Record<string, number> = { a: 5, b: 6, c: 7, d: 1, e: 2, s1: 3, s2: 4 };
  const l = packLayout(ids, edges, () => ({ w: 200, h: 50 }), (id) => lvl[id]);
  assert.deepEqual(l.chains.map((c) => c.id), ['d', 'a', 'singles']); // by level, standalone last
  const boxes = l.chains.map((c) => [c.x, c.y, c.x + c.w, c.y + c.h]);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, b] = [boxes[i], boxes[j]];
    assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], 'chains overlap');
  }
  for (const c of l.chains) for (const n of c.nodes) {
    const p = l.pos.get(n)!;
    assert.ok(p.x >= c.x && p.x + 200 <= c.x + c.w && p.y >= c.y && p.y + 50 <= c.y + c.h, `${n} outside its frame`);
  }
  assert.ok(l.pos.get('a')!.y < l.pos.get('b')!.y && l.pos.get('b')!.y < l.pos.get('c')!.y); // top to bottom
  const folded = packLayout(ids, edges, () => ({ w: 200, h: 50 }), (id) => lvl[id], new Set(['a']));
  assert.ok(!folded.pos.has('a') && folded.chains.find((c) => c.id === 'a')!.collapsed);
});

test('packed layout: a quest unlocking many dead-end quests does not make one endless row', () => {
  const kids = Array.from({ length: 40 }, (_, i) => `k${i}`);
  const l = packLayout(['root', ...kids], kids.map((k) => ({ from: 'root', to: k })), () => ({ w: 200, h: 50 }), () => 1);
  const c = l.chains[0];
  assert.ok(c.w < 1000, `chain width ${c.w}`);
  const ys = kids.map((k) => l.pos.get(k)!.y);
  assert.ok(Math.min(...ys) > l.pos.get('root')!.y); // still below their parent
  const seen = new Set(kids.map((k) => `${l.pos.get(k)!.x},${l.pos.get(k)!.y}`));
  assert.equal(seen.size, kids.length); // no two quests on the same spot
});

import { questListGroups } from '../src/views.ts';

test('quest list: in progress first, then available, to check, locked, done; lowest level first; gates left out', () => {
  const t = new Graph([
    { ...q(1, ''), level: 30 }, { ...q(2, ''), level: 10 }, { ...q(3, ''), level: 5 }, { ...q(4, ''), level: 1 }, { ...q(5, ''), level: 2 }, { ...q(6, ''), level: 3 },
  ]);
  const st: Record<string, 'done' | 'available' | 'locked' | 'unknown'> = { 'quest:1': 'available', 'quest:2': 'available', 'quest:3': 'locked', 'quest:4': 'done', 'quest:5': 'available', 'quest:6': 'done' };
  // quest 5 is marked in progress; quest 6 too, but it is done: it stays with the done ones
  const active = new Set(['quest:5', 'quest:6']);
  const groups = questListGroups(t, ['quest:1', 'quest:2', 'quest:3', 'quest:4', 'quest:5', 'quest:6', 'gate:x'], (id) => st[id], (id) => active.has(id));
  assert.deepEqual(groups, [
    { group: 'active', ids: ['quest:5'] },
    { group: 'available', ids: ['quest:2', 'quest:1'] },
    { group: 'locked', ids: ['quest:3'] },
    { group: 'done', ids: ['quest:4', 'quest:6'] },
  ]);
});

import { listGroupOf } from '../src/views.ts';

test('quest status shown on its sheet: « en cours » when started and not done, the same rule as the list', () => {
  assert.equal(listGroupOf('available', true), 'active');
  assert.equal(listGroupOf('locked', true), 'active');
  assert.equal(listGroupOf('unknown', true), 'active');
  assert.equal(listGroupOf('done', true), 'done');
  assert.equal(listGroupOf('available', false), 'available');
});

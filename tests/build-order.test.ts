import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortBuilds } from '../src/build-order.ts';

const b = (id: string, level: number, likes = 0, views = 0, updated: string | null = null) => ({ id, level, likes, views, updated });
const ids = (list: { id: string }[]) => list.map((x) => x.id).join(',');

test('sortBuilds: a wearable build comes before a closer build above the level', () => {
  // the old score put the level-200 build first for a level-190 character (10 + 15 − 3 < 40 − 3)
  const list = [b('high', 200, 50), b('low', 150, 50), b('mid', 185)];
  assert.equal(ids(sortBuilds(list, 190, 'match')), 'mid,low,high');
});

test('sortBuilds: every sort keeps wearable builds first, then applies itself', () => {
  const list = [b('a', 200, 99, 999, '2026-11-30'), b('c', 120, 5, 10, '2026-01-01'), b('d', 180, 20, 50, '2026-06-01'), b('e', 191, 1, 1, '2026-11-01')];
  assert.equal(ids(sortBuilds(list, 190, 'likes')), 'd,c,a,e');
  assert.equal(ids(sortBuilds(list, 190, 'views')), 'd,c,a,e');
  assert.equal(ids(sortBuilds(list, 190, 'recent')), 'd,c,a,e');
  assert.equal(ids(sortBuilds(list, 190, 'match')), 'd,c,e,a');
});

test('sortBuilds: a build at exactly the level is wearable; the input is not changed', () => {
  const list = [b('above', 51), b('equal', 50)];
  assert.equal(ids(sortBuilds(list, 50, 'match')), 'equal,above');
  assert.equal(ids(list), 'above,equal');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cosmeticRewards, mergeCosmetics } from '../src/rewards.ts';

test('cosmetic rewards: names once each, one unnamed entry for unknown ids', () => {
  assert.deepEqual(cosmeticRewards({ titles: 2, emotes: 1, titleNames: ['Vampyre', null], emoteNames: ['Fleurs'] }), [
    { kind: 'Titre', name: 'Vampyre' }, { kind: 'Titre', name: null }, { kind: 'Attitude', name: 'Fleurs' },
  ]);
  assert.deepEqual(cosmeticRewards({ titles: 0, emotes: 0, ornaments: 0, titleNames: [], emoteNames: [], ornamentNames: [] }), []);
});

test('cosmetic rewards: a database without names still shows the kind', () => {
  assert.deepEqual(cosmeticRewards({ titles: 1, emotes: 0, ornaments: 1 }), [{ kind: 'Titre', name: null }, { kind: 'Ornement', name: null }]);
  // mixed rows (one without names) fall back to the counts
  assert.deepEqual(cosmeticRewards(mergeCosmetics([{ titles: 1, emotes: 0 }, { titles: 0, emotes: 0, titleNames: [] }])), [{ kind: 'Titre', name: null }]);
});

test('cosmetic rewards: rows are merged, a name repeated over rows shows once', () => {
  const m = mergeCosmetics([
    { titles: 1, emotes: 0, ornaments: 0, titleNames: ['Héros'], emoteNames: [], ornamentNames: [] },
    { titles: 1, emotes: 1, ornaments: 0, titleNames: ['Héros'], emoteNames: ['Salut'], ornamentNames: [] },
  ]);
  assert.deepEqual(cosmeticRewards(m), [{ kind: 'Titre', name: 'Héros' }, { kind: 'Attitude', name: 'Salut' }]);
});

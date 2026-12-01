import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeChecklist, sanitizeCharacter, toggleChecklist } from '../src/character.ts';

test('checklists: old characters keep the same JSON; only known lists and valid monster ids are kept', () => {
  assert.equal('checklists' in sanitizeCharacter({ id: 'cold' }, 'c0')!, false);
  assert.equal('checklists' in sanitizeCharacter({ checklists: { archimonstres: [] } }, 'c0')!, false);
  const c = sanitizeCharacter({ checklists: {
    archimonstres: [2554, 2554, 0, -3, 1.5, '12', 1e9, null, 9],
    'avis-de-recherche': 'nope',
    evil: [1, 2],
  } }, 'c0')!;
  assert.deepEqual(c.checklists, { archimonstres: [2554, 9] });
  assert.equal(sanitizeCharacter({ checklists: [1, 2] }, 'c0')!.checklists, undefined);
  assert.equal(sanitizeCharacter({ checklists: { archimonstres: Array.from({ length: 3000 }, (_, i) => i + 1) } }, 'c0')!.checklists!.archimonstres!.length, 2000);
});

test('checklists: toggle ticks and unticks one list, merge only adds', () => {
  const c = sanitizeCharacter({ id: 'cabc' }, 'c0')!;
  const one = toggleChecklist(c, 'archimonstres', 7);
  assert.deepEqual(one.checklists, { archimonstres: [7] });
  const two = toggleChecklist(one, 'avis-de-recherche', 5);
  assert.deepEqual(two.checklists, { archimonstres: [7], 'avis-de-recherche': [5] });
  const back = toggleChecklist(toggleChecklist(two, 'archimonstres', 7), 'avis-de-recherche', 5);
  assert.equal('checklists' in back, false);
  assert.deepEqual(mergeChecklist(one, 'archimonstres', [7, 8, 'x', -1]).checklists, { archimonstres: [7, 8] });
  assert.deepEqual(mergeChecklist(one, 'archimonstres', 'corrupt').checklists, { archimonstres: [7] });
  // survives the server round trip
  assert.deepEqual(sanitizeCharacter(JSON.parse(JSON.stringify(two)), 'x')!.checklists, two.checklists);
});

test('history and objective ids survive validation; bad entries are dropped', () => {
  const c = sanitizeCharacter({
    id: 'cabc', done: ['quest:1', 'obj:7446', 'gate:x', 'evil'],
    history: [
      { at: '2026-11-19T10:00:00Z', source: 'scan', added: ['quest:1', '<script>'], removed: [], label: 'Capture' },
      { at: 'x', source: 'hacked', added: [], removed: [], label: '' },
      'nope',
    ],
  }, 'c0')!;
  assert.deepEqual(c.done, ['quest:1', 'obj:7446']);
  assert.equal(c.history.length, 1);
  assert.deepEqual(c.history[0].added, ['quest:1']);
  assert.equal(sanitizeCharacter({ history: Array.from({ length: 500 }, () => ({ source: 'manual', added: [], removed: [] })) }, 'c0')!.history.length, 200);
});

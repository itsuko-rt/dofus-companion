import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_CHARACTERS, backupFile, backupImportMessage, mergeBackup, sanitizeCharacter, type Character } from '../src/character.ts';

test('backup message: counts, replacements, and a warning only past the account limit', () => {
  assert.equal(backupImportMessage(1, 0, 1), '1 personnage importé.');
  assert.equal(backupImportMessage(3, 2, 5), '3 personnages importés (dont 2 remplacés par la version du fichier).');
  assert.doesNotMatch(backupImportMessage(5, 0, MAX_CHARACTERS), /Attention/, 'exactly the limit is fine');
  const over = backupImportMessage(5, 0, MAX_CHARACTERS + 3);
  assert.match(over, new RegExp(`contient maintenant ${MAX_CHARACTERS + 3} personnages`));
  assert.match(over, /Les 3 en trop/);
});

const NOW = '2026-12-01T12:00:00.000Z';
const ch = (id: string, extra: object = {}) => sanitizeCharacter({ id, name: id, done: ['quest:1'], updatedAt: '2026-01-01T00:00:00.000Z', ...extra }, 'cx')!;

test('backup: an exported file imports back into an empty browser with the same progress', () => {
  const a = ch('caaa', { level: 120, done: ['quest:1', 'ach:2'], checklists: { archimonstres: [2554] }, notes: 'n' });
  const b = ch('cbbb', { history: [{ at: NOW, source: 'scan', added: ['ach:2'], removed: [], label: 'x' }] });
  const r = mergeBackup([], backupFile([a, b], NOW), NOW);
  assert.equal(r.replaced, 0);
  assert.deepEqual(r.characters, [{ ...a, updatedAt: NOW }, { ...b, updatedAt: NOW }]);
});

test('backup: merge keeps local characters, the file copy replaces the one with the same id', () => {
  const local = [ch('caaa', { done: ['quest:9'] }), ch('ckeep')];
  const r = mergeBackup(local, backupFile([ch('caaa', { done: ['quest:1'] }), ch('cnew')], NOW), NOW);
  assert.equal(r.replaced, 1);
  assert.deepEqual(r.characters.map((c) => c.id), ['ckeep', 'caaa', 'cnew']);
  assert.deepEqual(r.characters.find((c) => c.id === 'caaa')!.done, ['quest:1']);
  assert.ok(r.imported.every((c) => c.updatedAt === NOW), 'stamped now so the imported copy wins the next sync');
  assert.equal(local.length, 2, 'the input list is not mutated');
});

test('backup: a repeated id in the file gives one character (last copy wins)', () => {
  const text = JSON.stringify({ app: 'atlas-des-douze', characters: [{ id: 'cdup', name: 'one' }, { id: 'cdup', name: 'two' }] });
  const r = mergeBackup([], text, NOW);
  assert.deepEqual(r.characters.map((c) => [c.id, c.name]), [['cdup', 'two']]);
});

test('backup: invalid entries are cleaned or skipped, as for any stored character', () => {
  const text = JSON.stringify({ app: 'atlas-des-douze', characters: [null, 'x', 42, { id: 'BAD ID!', done: ['quest:1', 'evil', 'quest:1'], level: 999,
    history: [{ at: NOW, source: 'toString', added: [], removed: [], label: 'x' }, { at: NOW, source: 'import', added: [], removed: [], label: 'ok' }] }] });
  const [c] = mergeBackup([], text, NOW).characters as [Character];
  assert.match(c.id, /^c[a-z0-9]+$/, 'an invalid id gets a fresh one');
  assert.deepEqual(c.done, ['quest:1']);
  assert.equal(c.level, 1);
  assert.deepEqual(c.history.map((h) => h.source), ['import'], 'a prototype key is not a change source');
});

test('backup: unusable files throw a message and leave the characters alone', () => {
  const local = [ch('caaa')];
  for (const [text, msg] of [
    ['{nope', /JSON illisible/],
    ['null', /pas une sauvegarde de ce site/],
    [JSON.stringify({ characters: [{ id: 'caaa' }] }), /pas une sauvegarde de ce site/],
    [JSON.stringify({ app: 'atlas-des-douze', characters: {} }), /pas une sauvegarde de ce site/],
    [JSON.stringify({ app: 'atlas-des-douze', characters: [] }), /Aucun personnage valide/],
    [JSON.stringify({ app: 'atlas-des-douze', characters: [null, 3] }), /Aucun personnage valide/],
  ] as const) assert.throws(() => mergeBackup(local, text, NOW), msg, text);
  assert.deepEqual(local, [ch('caaa')]);
});

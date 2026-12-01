import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { itemSources } from '../src/professions.ts';

const fakeDb = (gatherLevel: number) => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE job (id INTEGER, name TEXT);
    CREATE TABLE gather_skill (item_id INTEGER, job_id INTEGER, level_min INTEGER);
    CREATE TABLE recipe (result_id INTEGER, job_id INTEGER, level INTEGER);
    INSERT INTO job VALUES (2, 'Bûcheron'), (11, 'Forgeron');
    INSERT INTO gather_skill VALUES (100, 2, ${gatherLevel}), (100, 2, ${gatherLevel + 20});
    INSERT INTO recipe VALUES (200, 11, 40), (200, 11, 60);`);
  return db;
};

test('item sources: gathered, crafted (lowest level), other; maps built once per database path', () => {
  const source = itemSources(fakeDb(1), 'test-a');
  assert.deepEqual(source(100), { kind: 'gathered', jobId: 2, jobName: 'Bûcheron', levelMin: 1 });
  assert.deepEqual(source(200), { kind: 'crafted', jobId: 11, jobName: 'Forgeron', level: 40 });
  assert.deepEqual(source(300), { kind: 'other', drops: [] }); // no monster_drop table
  // same path: the cached maps are reused, even with another connection to (here) different data
  assert.equal((itemSources(fakeDb(50), 'test-a')(100) as { levelMin: number }).levelMin, 1);
  // another path builds its own maps
  assert.equal((itemSources(fakeDb(50), 'test-b')(100) as { levelMin: number }).levelMin, 50);
});

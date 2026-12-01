import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dataEtag, gameJson } from '../src/load.ts';

const req = (inm?: string) => new Request('http://x/api/quests/1', inm ? { headers: { 'if-none-match': inm } } : {});

test('dataEtag changes with a re-import (mtime or size) and with a restart, not otherwise', () => {
  const db = join(mkdtempSync(join(tmpdir(), 'etag-')), 'game-3.7.0.0.sqlite');
  writeFileSync(db, 'a');
  utimesSync(db, 1000, 1000);
  const first = dataEtag(db, 'b1');
  assert.equal(dataEtag(db, 'b1'), first);
  assert.match(first, /^"game-3\.7\.0\.0\.sqlite-.+-b1"$/);
  assert.notEqual(dataEtag(db, 'b2'), first, 'a restart may bring a new payload shape');
  utimesSync(db, 2000, 2000);
  assert.notEqual(dataEtag(db, 'b1'), first, 're-import, same size');
  assert.equal(dataEtag(null, 'b1'), '"none-b1"');
});

test('gameJson: 200 with ETag and no-cache, 304 when the browser holds the same version, 200 after a re-import', async () => {
  const db = join(mkdtempSync(join(tmpdir(), 'etag-')), 'game-1.sqlite');
  writeFileSync(db, 'a');
  utimesSync(db, 1000, 1000);
  let calls = 0;
  const body = () => ({ guides: [++calls] });
  const r = gameJson(req(), db, body, 'b');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'public, no-cache');
  const etag = r.headers.get('etag')!;
  assert.deepEqual(await r.json(), { guides: [1] });

  for (const inm of [etag, `W/${etag}`, `"other", ${etag}`]) {
    const same = gameJson(req(inm), db, body, 'b');
    assert.equal(same.status, 304, inm);
    assert.equal(await same.text(), '');
  }
  assert.equal(calls, 1, 'a 304 builds no body');

  writeFileSync(db, 'bb'); // the import rewrote the database
  const fresh = gameJson(req(etag), db, body, 'b');
  assert.equal(fresh.status, 200);
  assert.notEqual(fresh.headers.get('etag'), etag);
  assert.deepEqual(await fresh.json(), { guides: [2] });
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dataSkip } from './game-data.ts';

test('real-data tests: skip without data, fail without data when CI or REQUIRE_GAME_DATA asks for it (debt L8)', () => {
  assert.equal(dataSkip('data/game-1.sqlite', { CI: 'true' }), false);
  assert.equal(dataSkip(null, {}), 'run `npm run import` first');
  assert.equal(dataSkip(null, { CI: 'false', REQUIRE_GAME_DATA: '0' }), 'run `npm run import` first');
  assert.throws(() => dataSkip(null, { CI: 'true' }), /CI is set/);
  assert.throws(() => dataSkip(null, { REQUIRE_GAME_DATA: '1' }), /REQUIRE_GAME_DATA is set/);
});

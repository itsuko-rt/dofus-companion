import test from 'node:test';
import assert from 'node:assert/strict';
import { staticDataMissing } from '../src/load.ts';

test('static routes: missing game data fails `next build`, answers 503 at run time (debt M7)', async () => {
  assert.throws(() => staticDataMissing('phase-production-build'), /npm run import/);
  for (const phase of [undefined, 'phase-production-server', 'phase-development-server']) {
    const res = staticDataMissing(phase);
    assert.equal(res.status, 503);
    assert.match((await res.json()).error, /npm run import/);
  }
});

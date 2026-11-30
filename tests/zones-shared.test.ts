import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLevel } from '../src/zones-shared.ts';

test('level field: empty or non-numeric text gives no level; numbers are rounded and clamped to 1-200', () => {
  assert.equal(parseLevel(''), null);
  assert.equal(parseLevel('  '), null);
  assert.equal(parseLevel('abc'), null);
  assert.equal(parseLevel('57'), 57);
  assert.equal(parseLevel('57.6'), 58);
  assert.equal(parseLevel('0'), 1);
  assert.equal(parseLevel('-3'), 1);
  assert.equal(parseLevel('250'), 200);
});

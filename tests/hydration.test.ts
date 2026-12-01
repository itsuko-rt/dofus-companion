import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typedBeforeHydration } from '../components/useTypedBeforeHydration.ts';

test('typedBeforeHydration: hands over only text that differs from the server render', () => {
  assert.equal(typedBeforeHydration(null), null);
  assert.equal(typedBeforeHydration({ value: '', defaultValue: '' }), null);
  assert.equal(typedBeforeHydration({ value: '60', defaultValue: '60' }), null);
  assert.equal(typedBeforeHydration({ value: 'bouftou', defaultValue: '' }), 'bouftou');
  assert.equal(typedBeforeHydration({ value: '', defaultValue: '60' }), '', 'a field emptied before hydration stays empty');
});

import assert from 'node:assert/strict';
import { it } from 'node:test';
import speclint from '@honeyglass/speclint';

it('loads the built plugin under the package name', () => {
  assert.equal(speclint.meta.namespace, '@honeyglass/speclint');
});

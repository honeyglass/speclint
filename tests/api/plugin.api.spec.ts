import assert from 'node:assert/strict';
import { it } from 'node:test';
import speclint from '../../index.ts';

it('names the plugin and its namespace after the package', () => {
  assert.equal(speclint.meta.name, '@honeyglass/speclint');
  assert.equal(speclint.meta.namespace, '@honeyglass/speclint');
});

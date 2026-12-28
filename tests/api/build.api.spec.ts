import assert from 'node:assert/strict';
import { it } from 'node:test';
import speclint from '@honeyglass/speclint';
import { typesOf } from '@honeyglass/speclint/resolver';
import { runSpec } from '@honeyglass/speclint/rule-tester';

it('loads the built plugin under the package name', () => {
  assert.equal(speclint.meta.namespace, '@honeyglass/speclint');
});

it('runs the built rule tester on a rule that uses the built resolver', () => {
  const rule = {
    create: context => {
      typesOf(context, 'sample');
      return {};
    },
  } satisfies Parameters<typeof runSpec>[1]['rule'];
  const failures = runSpec('sample', { rule, valid: [{ code: 'open()' }], invalid: [] });
  assert.deepEqual(
    failures.map(({ form }) => form),
    ['written', 'spread'],
  );
});

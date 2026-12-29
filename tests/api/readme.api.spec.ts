import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { it } from 'node:test';
import speclint from '../../index.ts';
import manifest from '../../package.json' with { type: 'json' };

const README = `${import.meta.dirname}/../../README.md`;

const READY = [
  '@typescript-eslint/no-explicit-any',
  '@typescript-eslint/no-unsafe-argument',
  '@typescript-eslint/no-unsafe-assignment',
  '@typescript-eslint/no-unsafe-call',
  '@typescript-eslint/no-unsafe-member-access',
  '@typescript-eslint/no-unsafe-return',
  '@typescript-eslint/consistent-type-assertions',
  '@typescript-eslint/no-non-null-assertion',
  '@typescript-eslint/ban-ts-comment',
  '@typescript-eslint/consistent-type-imports',
  '@typescript-eslint/array-type',
  '@typescript-eslint/naming-convention',
  '@typescript-eslint/switch-exhaustiveness-check',
  'no-else-return',
  'unicorn/prefer-early-return',
  'unicorn/prefer-continue',
  'no-lonely-if',
  'unicorn/explicit-length-check',
  'unicorn/prefer-switch',
  '@typescript-eslint/prefer-for-of',
  '@typescript-eslint/prefer-optional-chain',
  '@typescript-eslint/prefer-nullish-coalescing',
  '@typescript-eslint/no-unnecessary-type-conversion',
  'eqeqeq',
  'prefer-const',
  'no-var',
  'object-shorthand',
  'prefer-template',
  'no-nested-ternary',
  'unicorn/consistent-function-scoping',
  'preserve-caught-error',
  '@typescript-eslint/only-throw-error',
  'no-eval',
  'no-new-func',
  'no-script-url',
  '@typescript-eslint/no-implied-eval',
  'jsdoc/no-restricted-syntax',
  'jsdoc/reject-any-type',
  'jsdoc/reject-function-type',
  'jsdoc/check-types',
];

it('links every own rule to its README section', () => {
  const urls = Object.entries(speclint.rules).map(([name, { meta }]) => [name, meta.docs.url]);
  assert.deepEqual(
    urls,
    urls.map(([name]) => [
      name,
      `https://github.com/honeyglass/speclint#honeyglassspeclint${name}`,
    ]),
  );
});

it('names @honeyglass/utils at the commit of the peer', async () => {
  const readme = await readFile(README, 'utf8');
  const lines = readme.matchAll(/"@honeyglass\/utils": "(.+)"/g);
  assert.deepEqual(
    Array.from(lines, ([, source]) => source),
    [manifest.peerDependencies['@honeyglass/utils']],
  );
});

it('names every rule recommended switches on, in a section or in the list of the other rules', async () => {
  const readme = await readFile(README, 'utf8');
  const named = new Set(Array.from(readme.matchAll(/^(?:#### |- \[)`(.+?)`/gm), ([, id]) => id));
  const on = speclint.configs.recommended.flatMap(({ rules = {} }) =>
    Object.entries(rules).flatMap(([id, entry]) => (entry === 'off' ? [] : [id])),
  );
  assert.deepEqual(
    on.filter(id => named.has(id) === false),
    [],
  );
});

it('has a README section for every own rule and every ready rule', async () => {
  const readme = await readFile(README, 'utf8');
  const sections = new Set(Array.from(readme.matchAll(/^#### `(.+)`$/gm), ([, id]) => id));
  const own = Object.keys(speclint.rules).map(name => `${speclint.meta.namespace}/${name}`);
  assert.deepEqual(
    [...own, ...READY].filter(id => sections.has(id) === false),
    [],
  );
});

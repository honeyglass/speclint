import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { tryawait } from '#try';

const HEAD = `
import { $try, trySync$, anyError } from '@honeyglass/utils/ts';
import { $try as attempt } from '@honeyglass/utils/ts';
declare const work: () => Promise<string>;
declare const isCached: boolean;`;

const sample = (body: string) => `${HEAD}
export const load = async () => {
${body}
};`;

const errors = [{ messageId: 'await' }];

const spec = {
  rule: tryawait,
  typed: {
    tsconfigRootDir: `${import.meta.dirname}/../..`,
    filename: 'tests/api/tryawait.sample.ts',
  },
  valid: [
    ...[
      `const { data, error } = await $try(work());\nif (error !== null) throw error;\nreturn data;`,
      `const { data } = await attempt(work());\nreturn data;`,
      `return $try(work(), { or: '', expected: anyError });`,
      `const { length } = await $try(work(), { or: '', expected: anyError });\nreturn length;`,
      `const { data, error } = trySync$(() => work());\nif (error !== null) throw error;\nreturn data;`,

      `const result = $try(work());\nreturn result;`,
      `const pending = $try(work());\nconst { data } = await pending;\nreturn data;`,
      `const [first, second] = await Promise.all([$try(work()), $try(work())]);\nreturn [first, second];`,
      `const { data } = (await $try(work())) as { data: string };\nreturn data;`,
      `const { data } = await (isCached ? $try(work()) : attempt(work()));\nreturn data;`,
      `let data;\n({ data } = await $try(work()));\nreturn data;`,

      `const { data } = void $try(work());\nreturn data;`,
      `const { data } = { data: $try(work()) };\nreturn data;`,
      `for (const { data } of [$try(work())]) await data;`,

      `const { data } = files.$try(work());\nconst { size } = (() => work())();\nreturn [data, size, import('./work.ts')];`,
      `const $try = (run: unknown) => ({ data: run });\nconst { data } = $try(work());\nreturn data;`,
      `function $try(run: unknown) {\n  return { data: run };\n}\nconst { data } = $try(work());\nreturn data;`,
    ].map(sample),
    `import { attempt as $try } from './attempt.ts';\nexport const { data } = $try(1);`,
    `const { $try } = require('@honeyglass/utils/ts');\nexport const { data } = $try(1);`,
    `import utils = require('@honeyglass/utils/ts');\nexport const { data } = utils.$try(1);`,
    `let { $try } = await import('@honeyglass/utils/ts');\nexport const { data } = $try(1);`,
    `var utils = await import('@honeyglass/utils/ts');\nexport const { data } = utils.$try(1);`,
    `const { $try = copy } = await import('@honeyglass/utils/ts');\nexport const { data } = $try(1);`,
    `const { $try: attempt } = await import('@honeyglass/utils/ts');\nexport const { data } = attempt(1);`,
    `import * as utils from '@honeyglass/utils/ts';\nexport const { data } = utils.$try(1);`,
    `import * as utils from '@honeyglass/utils/ts';\nexport const { data } = utils['$try'](1);`,
    `const utils = await import('@honeyglass/utils/ts');\nexport const { data } = utils.$try(1);`,
    `export const { data } = (await import('@honeyglass/utils/ts')).$try(1);`,
  ].map(code => ({ code })),
  invalid: [
    ...[
      `const { data, error } = $try(work());\nif (error !== null) throw error;\nreturn data;`,
      `const { data } = $try(work());\nreturn data;`,
      `const { error } = $try(work());\nreturn error;`,
      `const { error: failed } = $try(work());\nreturn failed;`,
      `let { data } = $try(work());\ndata = '';\nreturn data;`,
      `const { data } = attempt(work());\nreturn data;`,
      `const { data } = $try(() => work());\nreturn data;`,

      `const { length } = $try(work(), { or: '', expected: anyError });\nreturn length;`,
      `const [first] = $try(work(), { or: '', expected: anyError });\nreturn first;`,
      `let data;\n({ data } = $try(work()));\nreturn data;`,

      `const { data } = ($try(work()));\nreturn data;`,
      `const { data } = $try(work()) as unknown as { data: string };\nreturn data;`,
      `const { data } = <{ data: string }><unknown>$try(work());\nreturn data;`,
      `const { data } = $try(work())!;\nreturn data;`,
      `const { data } = $try(work()) satisfies unknown;\nreturn data;`,
      `const { data } = isCached ? $try(work()) : await attempt(work());\nreturn data;`,
      `const { data } = $try(await work());\nreturn data;`,
      `return await Promise.all([1, 2].map(() => {\n  const { data } = $try(work());\n  return data;\n}));`,
    ].map(sample),
    `${HEAD}\nexport const load = () => {\n  const { data } = $try(work());\n  return data;\n};`,
    `${HEAD}\nexport const { data } = $try(work());`,
  ].map(code => ({ code, errors })),
} satisfies Spec;

it('reports a $try call that is destructured without await', () => {
  assert.deepEqual(runSpec('tryawait', spec), []);
});

it('sees no helper in a file without types', () => {
  const valid = spec.invalid.map(({ code }) => ({ code }));
  assert.deepEqual(runSpec('tryawait', { rule: tryawait, valid, invalid: [] }), []);
});

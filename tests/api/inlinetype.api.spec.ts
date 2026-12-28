import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { inlinetype } from '#types';

const inline = { messageId: 'inline' };

const spec = {
  rule: inlinetype,
  valid: [
    `import type { Foo } from './a.ts';`,
    `import type { Foo, Bar as Baz } from './a.ts';`,
    `import type { default as Foo } from './a.ts';`,
    `import type Foo from './a.ts';`,
    `import type * as ns from './a.ts';`,
    `import type { Foo } from './a.ts';\nimport { bar } from './a.ts';`,

    `import { bar } from './a.ts';`,
    `import { bar as baz } from './a.ts';`,
    `import bar, { baz } from './a.ts';`,
    `import bar, * as ns from './a.ts';`,
    `import {} from './a.ts';`,
    `import './a.ts';`,

    `import { type } from './a.ts';`,
    `import { type as x } from './a.ts';`,
    `import { type as as } from './a.ts';`,
    `import { type, bar } from './a.ts';`,
    `import type from './a.ts';`,

    `import path = require('node:path');`,
    `import type path = require('node:path');`,
    `type Foo = import('./a.ts').Foo;`,
    `const load = () => import('./a.ts');`,

    `export { type Foo } from './a.ts';`,
    `export { type Foo, bar } from './a.ts';`,
    `type Foo = string;\nexport { type Foo };`,
    `export type { Foo } from './a.ts';`,
  ].map(code => ({ code })),
  invalid: [
    { code: `import { type Foo, bar } from './a.ts';`, errors: [inline] },
    { code: `import { bar, type Foo } from './a.ts';`, errors: [inline] },
    { code: `import { type Foo } from './a.ts';`, errors: [inline] },
    { code: `import { type Foo as Baz, bar } from './a.ts';`, errors: [inline] },
    { code: `import { type default as Foo } from './a.ts';`, errors: [inline] },
    { code: `import { type 'a-b' as Foo } from './a.ts';`, errors: [inline] },
    { code: `import { type type } from './a.ts';`, errors: [inline] },
    { code: `import { type as as Foo } from './a.ts';`, errors: [inline] },
    { code: `import bar, { type Foo } from './a.ts';`, errors: [inline] },
    {
      code: `import type { Foo } from './a.ts';\nimport { type Baz } from './b.ts';`,
      errors: [inline],
    },

    { code: `import { type Foo, type Baz, bar } from './a.ts';`, errors: [inline, inline] },
    { code: `import { type Foo, bar, type Baz } from './a.ts';`, errors: [inline, inline] },
    { code: `import { type Foo, type Baz } from './a.ts';`, errors: [inline, inline] },
  ],
} satisfies Spec;

it('reports each type marked inside the braces of an import', () => {
  assert.deepEqual(runSpec('inlinetype', spec), []);
});

it('names the one import to write for all the types', () => {
  const written =
    /import type \{ Foo(?: as FooRenamed)?, Bar as Baz(?:Renamed)? \} from '\.\/a\.ts'\.$/;
  const failures = runSpec('inlinetype', {
    rule: inlinetype,
    valid: [],
    invalid: [
      {
        code: `import { type Foo, type Bar as Baz, bar } from './a.ts';`,
        errors: [{ message: written }, { message: written }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { schemafile } from '#schema';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const MODULE = 'users/config.ts';
const SCHEMA = 'users/config.schema.ts';

const spec = {
  rule: schemafile,
  valid: [
    {
      code: "import { z } from 'zod';\nexport const Config = z.object({ name: z.string() });",
      filename: SCHEMA,
    },
    {
      code: "import { z } from '../core/zod.ts';\nexport const Names = z.array(z.string());",
      filename: SCHEMA,
    },
    ...['users/config.schema.tsx', 'users/config.schema.mts', 'users/config.schema.cts'].map(
      filename => ({
        code: "import { z } from 'zod';\nexport const Config = z.object({ name: z.string() });",
        filename,
      }),
    ),
    {
      code: "import type { z } from 'zod';\nimport { Config } from './config.schema.ts';\ndeclare const raw: unknown;\nconst parsed = Config.safeParse(raw);\nexport type Value = z.output<typeof Config>;",
      filename: MODULE,
    },
    {
      code: "import { z } from './other.ts';\nexport const value = z.object({});",
      filename: MODULE,
    },
    {
      code: "import { zodiac } from 'zodiac';\nexport const sign = zodiac.sign();",
      filename: MODULE,
    },
    {
      code: 'const z = { object: (value: object) => value };\nexport const value = z.object({});',
      filename: MODULE,
    },
    {
      code: "import path = require('node:path');\nexport const name = path.basename('a');",
      filename: 'users/config.cts',
    },
    {
      code: 'namespace Shapes {\n  export const area = () => 1;\n}\nimport area = Shapes.area;\narea();',
      filename: MODULE,
    },
    {
      code: "export import path = require('node:path');\npath.basename('a');",
      filename: 'users/config.cts',
    },
  ],
  invalid: [
    {
      code: "import { z } from 'zod';\nexport const Config = z.object({ name: z.string() });",
      filename: MODULE,
    },
    {
      code: "import { z } from '../core/zod.ts';\nexport const Config = z.object({}).strict();",
      filename: MODULE,
    },
    {
      code: "import { z } from '../node_modules/zod/index.js';\nexport const Count = z.coerce.number();",
      filename: MODULE,
    },
    {
      code: "import * as z from 'zod/v4';\nexport const Names = z.array(z.string());",
      filename: MODULE,
    },
    {
      code: "import { object, string } from 'zod';\nexport const Config = object({ name: string() });",
      filename: MODULE,
    },
    {
      code: "import { z as zod } from 'zod';\nexport const Name = zod.string();",
      filename: MODULE,
    },
    {
      code: "import { z } from 'zod';\nexport const Name = z.string();",
      filename: 'users/config.mjs',
    },
    ...[
      'users/config.schema.js',
      'users/config.schema.mjs',
      'users/config.schema.cjs',
      'users/config.schema.jsx',
    ].map(filename => ({
      code: "import { z } from 'zod';\nexport const Name = z.string();",
      filename,
    })),
  ].map(test => ({ ...test, errors: [{ messageId: 'call' }] })),
} satisfies Spec;

it('reports a call on Zod outside a schema file', () => {
  assert.deepEqual(runSpec('schemafile', spec), []);
});

it('names the call it found, also one that builds no schema', () => {
  const failures = runSpec('schemafile', {
    rule: schemafile,
    valid: [],
    invalid: [
      {
        code: "import { z } from 'zod';\nexport const textOf = (error: z.ZodError) => z.prettifyError(error);",
        filename: MODULE,
        errors: [{ message: /^'\w+\.prettifyError' is a call on Zod outside a schema file/ }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

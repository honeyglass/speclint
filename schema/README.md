# schema

The rules about data from outside: it reaches the code through a Zod schema, and each schema is
written once.

```ts
import { z } from 'zod';

// reported in user.ts, let through in user.schema.ts
const User = z.object({ name: z.string() });
```

## jsonparse

`jsonparse` reports `JSON.parse` on the global `JSON`, also through a `const` or as
`const { parse } = JSON`. Its option names the one function that may do so.

It does not see these:

- `globalThis.JSON.parse`
- a cast or a `!` on the global: `(JSON as Json).parse`, `JSON!.parse`
- a variable that is no `const`: `let json = JSON`
- a pattern outside a declaration: `({ parse } = JSON)`, and the default of a parameter,
  `({ parse } = JSON) => …`

## schemafile

`schemafile` reports every call on a name imported from `zod`, or from a file of that name such as
`./core/zod.ts`, also one that builds no schema, such as `z.prettifyError(error)`. It lets the call
through in a schema file: one whose name ends in `.schema.ts`, `.schema.tsx`, `.schema.mts` or
`.schema.cts`. It reads the file's name only, not whether a module stands beside it. It does not see
`require('zod')`, also not in `import z = require('zod')`.

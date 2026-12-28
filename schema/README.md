# schema

The rules about data from outside: it reaches the code through a Zod schema, and each schema is
written once.

```ts
import { z } from 'zod';

// reported in user.ts, let through in user.schema.ts
const User = z.object({ name: z.string() });
```

`jsonparse` reports every place that takes `parse` from the global `JSON`, also through a `const` or
as `const { parse } = JSON`. Its option names the one function that may do so. It does not see
`globalThis.JSON.parse`, `(JSON as Json).parse`, or an assignment such as `({ parse } = JSON)`.

`schemafile` reports every call on a name imported from `zod`, or from a file of that name such as
`./core/zod.ts`, also one that builds no schema, such as `z.prettifyError(error)`. It reads the
file's name only, not whether a module stands beside it. It does not see `require('zod')`, also not
in `import z = require('zod')`.

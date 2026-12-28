# schema

The rules about data from outside: it reaches the code through a Zod schema, and each schema is
written once.

```ts
import { z } from 'zod';

// reported in user.ts, let through in user.schema.ts
const User = z.object({ name: z.string() });
```

`schemafile` reports every call on a name imported from `zod`, or from a file of that name such as
`./core/zod.ts`, also one that builds no schema, such as `z.prettifyError(error)`. It reads the
file's name only, not whether a module stands beside it. It does not see `require('zod')`, also not
in `import z = require('zod')`.

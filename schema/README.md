# schema

The rules about data from outside: it reaches the code through a Zod schema, and each schema is
written once.

```ts
import { z } from 'zod';

// reported in user.ts, let through in user.schema.ts
const User = z.object({ name: z.string() });
```

`schemafile` knows a schema by its import: a call on a name imported from `zod`, or from a file
of that name such as `./core/zod.ts`. It reads the file's name only, not whether a module stands
beside it, and it does not see `require('zod')`.

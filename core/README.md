# core

What at least two features share: the resolver, the checks for a `$try` call, the comparison of a
path with its end, and what enters the package from outside: the types of `eslint`, `typescript`, and
the `RefusalError` this package throws.

```ts
import type { Rule } from '#core';
import { originalName } from '#core';
```

`endsWithPath` compares whole parts of a path, so `xcore/json.ts` does not end with `core/json.ts`.
The end is written with `/`, and it also matches a path of Windows, `C:\repo\core\json.ts`.

A rule author outside the package gets the resolver through [resolver/](../resolver/README.md).

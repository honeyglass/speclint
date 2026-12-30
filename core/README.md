# core

What at least two features share: the resolver, the origin of a helper of `@honeyglass/utils/ts`, the
checks for a `$try` call, the comparison of a path with its end, and what enters the package from
outside: the types of `eslint`, `typescript`, and the `RefusalError` this package throws.

```ts
import type { Rule } from '#core';
import { originalName } from '#core';
```

In a file with types, `origin.ts` is the one place that decides whether a value is a helper of the
package. It asks TypeScript where `@honeyglass/utils/ts` leads from the linted file, and compares the
symbol behind a name with the exports of that file. In a file without types the names decide: `origin.ts`
takes what comes straight from `@honeyglass/utils/ts`, and `trycall.ts` goes by the imported name alone.
[try/](../try/README.md) lists what neither follows.

`endsWithPath` compares whole parts of a path, so `xcore/json.ts` does not end with `core/json.ts`.
The end is written with `/`, and it also matches a path of Windows, `C:\repo\core\json.ts`.

A rule author outside the package gets the resolver through [resolver/](../resolver/README.md).

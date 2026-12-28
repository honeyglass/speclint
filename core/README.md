# core

What at least two features share: the resolver, the checks for a `$try` call, and the types of
`eslint` and `typescript`, which enter the package here.

```ts
import type { Rule } from '#core';
import { originalName } from '#core';
```

A rule author outside the package gets the resolver through [resolver/](../resolver/README.md).

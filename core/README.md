# core

What at least two features share: the resolver, and the types of `eslint` and `typescript`, which
enter the package here.

```ts
import { originalName, type Rule } from '#core';
```

A rule author outside the package gets the resolver through [resolver/](../resolver/README.md).

# types

The rules about how the code writes its types.

```ts
import { type User, load } from './user.ts'; // reported
```

```ts
import type { User } from './user.ts'; // let through
import { load } from './user.ts';
```

`inlinetype` reports each type marked inside the braces of an import, also one with an alias, one
beside a default import, and one in an import that holds only types. Its message names the one
`import type` that takes all of them.

It lets these through:

- a value named `type`, as in `import { type } from './a.ts'` or `import { type as kind } from './a.ts'`
- an export, as in `export { type User } from './user.ts'`

> [!WARNING]
> Do not set `fixStyle: 'inline-type-imports'` for `@typescript-eslint/consistent-type-imports`: its
> fix then writes the form `inlinetype` reports. The default writes `import type`.

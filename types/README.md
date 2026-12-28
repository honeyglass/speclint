# types

The rules about how the code writes its types.

## inlinetype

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

## privatefield

```ts
class Counter {
  private count = 0; // reported
  #total = 0; // let through
}
```

`privatefield` reports the keyword `private` on a field, static or not, and on a parameter that
declares one, as in `constructor(private name: string)`. The two get a message each, since a name
with `#` cannot stand in a parameter list: there the class declares the field, with `readonly` if the
parameter has it, and the constructor assigns it.

It lets these through:

- `private` on a constructor, a method, a getter, a setter or an `accessor`
- a field with `public`, `protected`, `readonly` or no modifier

It has no fix: a new name for the field changes every use of it, also uses outside the class such as
`user['name']`.

> [!WARNING]
> With `experimentalDecorators`, TypeScript refuses a decorator on a `#` field (`TS1206`), so a
> decorated `private` field cannot take the form `privatefield` asks for.

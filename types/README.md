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
parameter has it, and the constructor assigns it. A field in a `declare class` or in a `.d.ts` file is
reported too, also where it describes code of someone else.

It lets these through:

- `private` on a constructor, a method, a getter, a setter or an `accessor`
- a field with `public`, `protected`, `readonly` or no modifier

It has no fix: a new name for the field changes every use of it, also uses outside the class such as
`user['name']`.

> [!WARNING]
> With `experimentalDecorators`, TypeScript refuses a decorator on a `#` field (`TS1206`), so a
> decorated `private` field cannot take the form `privatefield` asks for.

## voidreturn

```ts
const run = (): void => {}; // reported
type Done = () => void; // let through
```

`voidreturn` reports `void` as the return type of a function with a body: a declaration, a function
expression, an arrow function, a method, a getter, and the implementation below overload signatures.

It lets these through:

- a function without a body: a function type, a method of an interface, an overload signature, an
  abstract method, and everything behind `declare`
- a return type that holds `void` inside another type, as in `Promise<void>` or `void | Promise<void>`

It has no fix: without `: void`, an arrow function with an expression as its body returns the type
of that expression, as in `(): void => JSON.parse(text)`, which then returns `any`. Put such a body
in braces.

> [!WARNING]
> With `isolatedDeclarations`, TypeScript demands a written return type on an exported function
> (`TS9007`) and on a method of an exported class (`TS9008`). Write it where `voidreturn` lets it
> through: in the type of the constant, as in `export const run: () => void = () => { … }`, or in a
> signature above the function or the method, as in `run(): void;`.

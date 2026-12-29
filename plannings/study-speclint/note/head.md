# Rules a declaration file can enforce

Research only; nothing is decided. The question was which rules of a well-known ESLint plugin a
generated TypeScript declaration file could enforce in ESLint's place, so that the compiler
refuses the code and the rule's advice is the error message.

Measured on 2026-12-29 with `eslint-plugin-unicorn` 81.0.2 (386 of its 406 rules; the other 20
are deprecated), TypeScript 6.0.3 (`strict`, `es2022`, `dom`) and the real rules, run with type
information.

## The idea

A declaration file adds a signature to a library function. The signature matches every call, and
its return type decides: the reported form gets a type that fits nowhere and carries the advice.

```ts
declare const refused: unique symbol;
type Refused<Message extends string> = { readonly [refused]: Message };
type IsAny<T> = 0 extends 1 & T ? true : false;

interface Array<T> {
  flat<A, D extends number>(
    this: A,
    depth: D,
  ): IsAny<D> extends true ? FlatArray<A, D>[] : number extends D ? FlatArray<A, D>[] : D extends 1
    ? Refused<'unicorn/no-unnecessary-array-flat-depth: flat() has the depth 1 already, drop the argument.'>
    : FlatArray<A, D>[];
}
```

```ts
const b: number[] = rows.flat(1);
// TS2740: Type 'Refused<"unicorn/no-unnecessary-array-flat-depth: flat() has the depth 1 already,
// drop the argument.">' is missing the following properties from type 'number[]': ...
const g: number[] = deep.flat(2); // compiles
const h: unknown[] = rows.flat(depth); // compiles: depth is typed number
```

## Result


# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it, and the rules about what they replace: the native `try` block
and the promise chain.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

The rules know a helper by its origin: they ask the TypeScript compiler whether the value is the export
of that name in `@honeyglass/utils/ts`. The name in the file and the path of the import do not count:

```ts
import { attempt } from '#core'; // core/index.ts hands on $try as attempt
import * as utils from '@honeyglass/utils/ts';
const { data, error } = attempt(read()); // reported: the await is missing
const { data: text } = await utils.$try(read()); // reported: the error is lost
```

`tryawait` and `trycause` do not see these:

- a helper that code hands on by hand: `const run = $try`, `const { $try: run } = utils`, an argument, a
  member of an object, `export default $try` for the file that imports it
- a helper called another way: `$try.call(…)`, `$try.bind(…)`, `(0, $try)(…)`, a cast,
  `($try as Run)(…)`, and `utils[key]`: they read a key in brackets only as a text, `utils['$try']`
- a helper that comes another way than by an ES `import`, an ES `export` or an awaited `import(…)`: by a
  `require(…)`, an `import x = …`, an `export =`
- a helper or a module of an awaited `import(…)` that a variable other than a `const` holds, or a pattern
  with a default, an array or a rest
- a helper from a file that also has an export whose name is no identifier, `export { run as 'a-b' }`
- what only has the name of a helper: a copy, a parameter, a `declare const`, a name the file does not
  declare
- any helper in a file linted without types

`tryimport` reports the names `$try`, `trySync$` and `anyError` in the last five. Under another name
such a value gets no lint error.

## nativetry

`nativetry` reports every `try` block with a `catch`, also one with a `finally`, one inside a function
handed to `$try`, and one in a test. A `try` with `finally` alone passes. It has no fix: the code
after the block changes too.

`await $try(…)` stands in an async function or at the top level of a module, `trySync$(…)` in a
function that must stay synchronous. What the block holds decides how it moves:

| In the `try` block | Instead |
| :-- | :-- |
| several steps | one function for `$try`, which returns what `data` holds |
| `await`, a `for await` loop without a `yield` | the function is async: `await $try(async () => { … })` |
| `using file = open(path)` | it moves into the function and closes the file when that ends; return what was read, not `file`; beside a `yield`, the last row holds |
| `return` | the function returns the value, and `return data` stands after the check of `error` |
| a `return`, `break` or `continue` under a condition | the function returns what decides, and the `return`, `break` or `continue` stands after the check |
| a variable the code below reads | the function returns it, several as one object |
| a variable read after a failure too | it becomes a property above, `const held: { text: string \| null } = { text: null }`, and the function sets `held.text`; for a `let`, TypeScript keeps the type of the first value |
| a `catch` that answers a value for one error | `await $try(work, { or, expected })`; after `trySync$`, answer it for that error and throw the others |
| a `catch` that answers a value for every error | `await $try(work, { or, expected: anyError })`; after `trySync$`, `if (error === null) return data; if (anyError(error)) return ''; throw error;` |
| a `finally` beside the `catch` | `try { … } finally { … }` stays, with the `$try` call and the code of the `catch` inside |
| `yield` or `yield*` | the whole block moves into a generator of its own, and a loop calls the `next()` of that one in `$try` or `trySync$`, as below |

A thrown value that is no `Error`, such as a string, stands in `error` as an `Error` with that value
as its `cause`.

A block with a `yield` stays as it is, in a generator without the `try`. What fails in it, at any place,
comes out of `next()`:

```ts
async function* block(path: string) {
  using file = open(path);
  for await (const { text } of pagesOf(file)) yield text;
}

async function* texts(path: string) {
  const inner: AsyncIterator<string> = block(path);
  try {
    for (;;) {
      const { data: step, error } = await $try(() => inner.next());
      if (error !== null) throw new RefusalError({ ...unreadable, cause: error });
      if (step.done === true) break;
      yield step.value;
    }
  } finally {
    await inner.return?.();
  }
}
```

The `finally` closes the block, and with it the file, when the caller stops early. A synchronous
generator takes `Iterator` and `trySync$`, without `async` and `await`.

In a generator of its own, these parts of the block mean something else:

- a `return` ends the block alone: `step.value` holds what it returned once `step.done` is `true`,
  typed by `AsyncIterator<string, number>`
- a `break` or `continue` out of the block, or in the code of the `catch`, stands after the check and
  would hit the new loop: it names its target, `continue each`, with `each:` before the outer loop
- `const answer = yield question` gets `undefined`, unless the loop hands the value on:
  `inner.next(sent)` and `sent = yield step.value`, with the type of `sent` as the third of `inner`
- `this` and `arguments` are its own: hand over `this` itself, `block.call(this)`, and what the block
  reads of `arguments`; for `super` and a private name, `this.#kinds`, the block becomes a method
- a variable handed over is a copy: where the block sets it, or it changes while the block runs, write
  the block inside the function

The loop differs from the native block here:

- when the caller stops early, an error of the closing goes to the caller and not to the code after the
  check; after `.throw(error)` it takes the place of `error`
- the block gets nothing the caller hands in with `.throw(error)` or `.return(value)`
- for `yield*`, the value the caller hands in with `.next(value)` is lost

> [!WARNING]
> A generator whose caller hands it an error with `.throw(error)` gets it at its `yield`. No function
> can hold that `yield`, so neither helper catches this error. The rule reports the block all the same.

## tryawait

`tryawait` reports a `$try` call that is destructured without `await`, in a declaration or in an
assignment, with one argument or two. `trySync$` answers no promise, so it passes.

It reads only the pattern that takes the call itself. It does not report these, although the promise
is not awaited:

- a result in a variable: `const run = $try(work())`, then `run.error` or `const { data } = run`
- a call that is the default of a pattern: `({ data } = $try(work())) => data`
- a call in an array: `for (const { data } of [$try(work())])`

## trycause

`trycause` reports a call whose error is neither thrown nor given to a `cause`, as a property or in
`failure.cause = error`.

It follows the result and its error into a variable:

- a declaration: `const run = await $try(work())`, `const failed = run.error`
- an assignment, also in a branch or a loop: `last = error`, `first ??= error`,
  `({ data, error } = await $try(work()))`

It reads no order: where two values go to one variable, a `throw` of that variable counts for both.

It does not follow these, and reports the call although the error may be passed on later:

- an assignment to a property or an element, `this.last = error`, but for `cause`
- a rest element or a default, `const { data, ...rest }` and `const { error = null }`
- a result or an error that is returned, passed to a function, or stands in an array, as in
  `Promise.all`

## promisechain

`promisechain` reports a call of `.then` or `.catch` on a promise, each call of a chain on its own.
It has no fix: the function around the call changes too.

```ts
fetchUser().then(show); // reported: the type is Promise
fetchUser().then(show).catch(warn); // reported twice

class Task extends Promise<string> {}
task.then(show); // reported: Task inherits from Promise

class Steps {
  then(yes: Run, no: Run) {
    return [yes, no];
  }
}
steps.then(a, b); // let through: a class of your own
```

The rule asks one thing of the value before the call: is it a promise? The type decides, not the name.

- It is a promise when its type is the built-in `Promise` or `PromiseLike`, or inherits from one: a
  class or an interface that extends it, also through a mixin. A union with a promise in it, also
  behind `?.`, an intersection with one and a type parameter bound to one count too
- An object of your own with a method `then` is no promise, whatever its `then` takes: two callbacks,
  a rest list, overloads

It lets these through:

- `.finally(close)`: it takes neither the result nor the error, as in `await read().finally(close)`
- `super.then(…)`, since `await super` is no code
- a method that is not called, `const next = work.then`

The type of these is no promise and inherits from none, so they pass as well:

- the type `any`, and with it a chain in untyped code
- a class that only implements `PromiseLike`, `class Wrap implements PromiseLike<string>`
- an object, an interface or the type of a library with the members of a promise that does not extend
  one, such as the query of some database clients
- a mapped copy of a promise, such as `Readonly<Promise<string>>` or `Pick<Promise<string>, 'then'>`,
  and an interface that extends only such a copy
- a class itself: `Job.then(…)` calls the static `then` of `class Job extends Promise<string>`

A type that extends a promise and whose own `then` takes `any` is reported too, although TypeScript
refuses `await` on it. Give that `then` the parameters of the promise's own:
`then(...run: Parameters<Promise<string>['then']>)`.

## tryimport

`tryimport` goes over every occurrence of the names `$try`, `trySync$` and `anyError` in a file, and
reports each one but these two:

- a type
- a helper of `@honeyglass/utils/ts`, where the TypeScript compiler proves that it comes from there

It has no fix: an import to add and a copy to delete are more than one place. An occurrence is an
identifier at any place of the syntax, and a string in place of a name: `utils['$try']`,
`{ '$try': run }`, `export { run as '$try' }`, `declare module '$try' {}`. A string anywhere else is a text.

A key in brackets, as in `utils[key]` or `{ [key]: run }`, counts by its type: where that is the text of
one of the three names, or a union with one, whether the key is a `const`, a cast or the member of an
enum. A `const` that holds the text counts too when it is typed as `string`. Such a key proves no helper,
also on the package itself: write `utils.$try`, or the text in the brackets, `utils['$try']`. In a file
without types the text alone counts, also in a `const`.

Three forms prove where a helper comes from:

```ts
import { $try } from '@honeyglass/utils/ts';
export { $try } from '@honeyglass/utils/ts';
const { $try } = await import('@honeyglass/utils/ts');
```

Every step from the name to the package has to be an `import` or an `export` of an ES module, also in
each file that hands the helper on; the first step may be an awaited `import(…)`. A variable that holds
what the `import(…)` gives has to be a `const`, since a `let` or a `var` can get another value. Its
pattern holds only names and patterns of objects, since a default can bring another value. The
occurrence itself is a name in one of these forms, a use of such a name in an expression, or a member or
a pattern key on a module that such a form gave.

| The occurrence | Example | |
| :-- | :-- | :-- |
| straight from the package, also renamed | `import { $try as attempt } from '@honeyglass/utils/ts'` | passes |
| from a file that hands it on, whatever the path to it | `from '../core/try.ts'`, `from '#core'`, `from '$lib/try'` | passes |
| handed on under another name, or through several files | `import { attempt as $try } from '#core'` | passes |
| from an `import()` of a path written in the call | `const { $try } = await import('#core')` | passes |
| on a namespace import or an awaited `import()` | `utils.$try(work())`, `const { $try: attempt } = utils` | passes |
| from another package that hands on the real helper | `import { $try } from 'toolbox'` | passes |
| a use of such a name in an expression, but for the few places below | `run($try)`, `const run = $try` | passes |
| a type, and a name inside a type | `type anyError = Error`, `typeof $try` in a type | passes |
| from a `require(…)`, the package itself included: the compiler answers `any` | `const { $try } = require('@honeyglass/utils/ts')` | reported |
| behind an `import x = …` | `utils.$try` after `import utils = require('@honeyglass/utils/ts')` | reported |
| in an `import x = …`, whatever the value | `import attempt = utils.$try` | reported |
| on an own object, or on a value of type `any` | `tools.$try(work())` | reported |
| a copy in an own file, also behind a file that hands it on | `import { $try } from './copy.ts'` | reported |
| written in the file: a function, a variable, a class, a parameter | `const { $try } = helpers` | reported |
| a key, a method, an enum member, a label, a private name | `{ $try: run }`, `{ $try }`, `class Runner { $try() {} }` | reported |
| in JSX | `<utils.$try />` | reported |
| a new value for the name | `$try = copy` | reported |
| something else under the name | `import { parseJson as $try } from '@honeyglass/utils/ts'` | reported |
| from another package with a helper of its own | `import { $try } from 'other-utils'` | reported |
| nothing the compiler finds: the package is missing, or only a `declare module` names it | `import { $try } from './gone.ts'` | reported |

The table names examples, not all places: what is no type and not proven is reported, wherever it
stands. A name of your own needs another name. The message says how far the way of the value leads, with
the file and the line, so nobody has to follow the imports. Where an import from `@honeyglass/utils/ts`
gives no such helper in the file, as without the package installed, the message says that too.

Each occurrence is reported on its own, so an import of a copy is reported, and each use of it too.
`const $try = tools.$try` is reported twice, for the variable and for the member.

A type or an interface that the file itself or a `declare global` declares passes under such a name,
also when an export gives it the name, `export type { Own as anyError }`: a type is no value. The import
of one from another file is reported.

In a file linted without types each occurrence is reported that the syntax does not show to be a type,
the direct import from the package too: only the compiler can prove an origin. The message says to lint
the file with types.

### Reported, although the package stands behind it

- `import('@honeyglass/utils/ts').then(({ $try }) => …)`, and an `import()` that a variable
  keeps before the `await`: `const load = import('…')`, then `(await load).$try`
- an `import()` of a path in a variable, `await import(path)`: the compiler answers `any`
- the name in a file that imports it from a variable, `export const { $try } = await import(…)`, or from a
  default export of a value, `export default $try`: hand it on with `export { $try } from '…'` or
  `export { $try as default } from '…'`
- the name declared without an import or the pattern of an awaited `import(…)`: `const { $try } = utils`,
  `const $try = (await import('…')).$try`
- an awaited `import(…)` in any declaration that is no `const` statement: a `let` or a `var`, also when
  nothing writes to it, a `using`, the head of a `for`
- a pattern with a default, an array or a rest on the way to the name:
  `const { $try = copy } = await import('…')`, `const { utils: { $try } = copies } = await import('…')`
- the key of a pattern that such a declaration or such a default holds, also on a namespace import:
  `let { $try: attempt } = utils`, `const { $try: attempt = copy } = utils`
- a use as a decorator, `@$try`, as the value of an enum, `Open = $try`, in `export = $try`, as the key of
  a method or of an abstract member, `[$try]() {}`, and as a spread child in JSX, `<a>{...$try}</a>`
- a key in brackets that does not hold the text itself, also on the way to the name: `utils[key]`,
  `utils[Step.Try]`, `const { [key]: attempt } = utils`, `core[key].$try`
- the `default` that Node adds to an `import()` of a CommonJS file
- a cast, a `satisfies` or a `!` on the way: `(await import('…')) as typeof import('…')`, `utils!.$try`
- `$try` on a namespace that went through a variable, a parameter or a spread, such as
  `const all = { ...utils }`
- a pattern outside a declaration: `({ $try: attempt } = await import('…'))`
- a helper from a file with an `export =`, such as `export = { $try }`, or with an export whose name is no
  identifier, `export { run as 'a-b' }`. An `export *` from the second kind of file hands the helper on
- `tools.$try` where `tools` is a `declare namespace`, or a namespace import or an awaited `import(…)` of a
  `declare module`
- an import of a helper beside an interface of the same name in the file
- a second copy of the package, which another package brings along and hands on
- an import by the path into the package, `'./node_modules/@honeyglass/utils/dist/ts/index.js'`, where
  that folder is a link, as pnpm makes it
- an alias in `paths` that leads to another file of the package than its own name does, such as the
  sources of a linked checkout
- an entry in `paths` that gives the name `@honeyglass/utils/ts` to an own file, although Node loads the
  package there
- a file from whose folder the compiler does not find `@honeyglass/utils/ts` itself, such as in a
  workspace package that does not list it, or where the package is installed under another name alone:
  add it to that `package.json`

### What it does not see

- a copy under another name, `const attempt = …`
- a helper that code hands on by hand under another name: `const run = $try`,
  `export const attempt = utils.$try`, `export default utils.$try`, `export default $try`. The helper
  passes there, and none of the three rules follows `run`, `attempt` or the default import
- a name behind a key whose type names no text: `string`, as of `let key = '$try'`, a parameter or
  `'$' + 'try'`, a type parameter, or an intersection
- `export * from './copy.ts'`: the file that imports the name from there is reported, not this line
- two `export *` in one file that both hold the name, the package's first: TypeScript reports the second,
  Node refuses an `import` of the name, and `import()` gives `undefined` for it
- `export type { $try }` from the package beside `export * from './copy.ts'`: the types lead to the
  package, and Node gives the copy
- a file that Node loads in place of the one the types name: an entry in `imports` with one target for
  `types` and another for `default`, a `try.js` beside the `try.ts`, `paths` and `imports` that lead one
  name to two files, a `try.d.ts` or a `declare module` written by hand that hands on the helper of the
  package
- a folder somebody put into `node_modules` under the name of the package

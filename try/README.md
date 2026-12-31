# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it, and the rules about what they replace: the native `try` block
and the promise chain.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

The rules know a helper by its origin: they ask the TypeScript compiler whether an import leads to the
export of that name in `@honeyglass/utils/ts`. The path of the import does not count:

```ts
import { $try } from '#core'; // core/index.ts hands it on: export { $try } from '@honeyglass/utils/ts'
const { data, error } = $try(read()); // reported: the await is missing
```

In a file linted with types, `tryawait` and `trycause` see a helper in the call of a name that an ES
`import` declares, a renamed or a default one too, or exactly `const { $try } = await import('…')`, also
with another name in the braces. The import has to lead to the helper as [tryimport](#tryimport) asks it,
and no other declaration of the name, such as an interface, stands beside the import or before the
`const`.

They see no helper in a call through a member, a key or another pattern. Where such a call or pattern
holds `$try`, `trySync$` or `anyError` itself, as in `utils.$try(…)`, `tryimport` reports the name.
`refusalthrow` of [errors/](../errors/README.md) sees a helper only through the same forms as `tryawait`
and `trycause`, so it reports `throw error` behind another call of a helper, such as `utils.$try(…)`.

No rule sees a helper in calls such as these:

- a helper that code hands on by hand under another name: `const run = $try`, an argument, a member of
  an object, `export default $try` for the file that imports it
- a helper called another way: `$try.call(…)`, `$try.bind(…)`, `(0, $try)(…)`, a cast,
  `($try as Run)(…)`
- a helper that a file speclint does not check hands on under another name, `attempt`, read in another form
  than the two above, such as `tools.attempt(…)`, `let { attempt } = await import('tools')` or a
  `require(…)`
- the same helper behind an import that does not lead to it as `tryimport` asks, such as one from a second
  copy of the package. The list
  [Imports it reports, although the package stands behind them](#imports-it-reports-although-the-package-stands-behind-them)
  names more. Under another name no rule sees a helper behind such an import
- a helper under another name in a file linted without types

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

`tryimport` goes over every occurrence of the names `$try`, `trySync$` and `anyError` in a file. One
passes only as one of these five:

| | The occurrence | Example |
| :-- | :-- | :-- |
| 1 | the name in a named import, `import type` too | `import { $try } from '@honeyglass/utils/ts'` |
| 2 | the name in an export with `from` | `export { $try } from '@honeyglass/utils/ts'` |
| 3 | the name in exactly this statement | `const { $try } = await import('@honeyglass/utils/ts')` |
| 4 | a read, in an expression, of a name that 1 or 3 declares | `run($try)`, `const run = $try` |
| 5 | a type, and a name inside a type | `type anyError = Error`, `typeof $try` in a type |

In 1, 2 and 3 the TypeScript compiler has to lead the name to the export of the same name in
`@honeyglass/utils/ts`. The path may be another one, `'#core'` or `'toolbox'`, as long as every step from
there to the package is an `import` or an `export` of an ES module.

The table is an allow-list: an occurrence it does not name is reported, also when it runs the real
helper. One example, with the named import as the way out:

```ts
import * as utils from '@honeyglass/utils/ts';
await utils.$try(work()); // reported

import { $try } from '@honeyglass/utils/ts';
await $try(work()); // let through
```

It has no fix: an import to add and a copy to delete are more than one place. An occurrence is an
identifier at any place of the syntax, and a string in place of a name: `utils['$try']`,
`{ '$try': run }`, `export { run as '$try' }`, `declare module '$try' {}`. A string anywhere else is a text.

A key in brackets, as in `utils[key]` or `{ [key]: run }`, counts by its type: where that is the text of
one of the three names, or a union with one, whether the key is a `const`, a cast or the member of an
enum. A `const` that holds the text counts too when it is typed as `string`. In a file without types the
text alone counts, also in a `const`.

| Reported | Example |
| :-- | :-- |
| another name, on either side | `import { $try as attempt } from '…'`, `export { attempt as $try } from '…'` |
| an export without `from`, a default import | `export { $try }`, `import $try from '…'` |
| a member, and any key in brackets | `utils.$try(work())`, `utils['$try']` |
| a pattern of anything but the bare `import()` | `const { $try } = utils` |
| an `import()` in any other form: a `let`, an `export` before it, a rename, a default, a second level | `const { core: { $try } } = await import('…')` |
| from a `require(…)`, an `import x = …` or an `export =` | `const { $try } = require('@honeyglass/utils/ts')` |
| a copy in an own file, also behind a file that hands it on | `import { $try } from './copy.ts'` |
| written in the file: a function, a variable, a class, a parameter | `const { $try } = helpers` |
| a key, a method, an enum member, a label, a private name | `{ $try: run }`, `{ $try }`, `class Runner { $try() {} }` |
| in JSX, but for a value in braces, `run={$try}` | `<$try />` |
| a new value for the name | `$try = copy` |
| something else under the name | `import { parseJson as $try } from '@honeyglass/utils/ts'` |
| from another package with a helper of its own | `import { $try } from 'other-utils'` |
| nothing the compiler finds: the package is missing, or only a `declare module` names it | `import { $try } from './gone.ts'` |

This table names examples, and the one above is the whole list of what passes. A value of your own needs
another name. The message says where the way of the value ends, with the file and the line, so nobody has
to follow the imports. Where an import from `@honeyglass/utils/ts` gives no such helper in the file, as
without the package installed, the message says that too.

Each occurrence is reported on its own, so an import of a copy is reported, and each use of it too.
`const $try = tools.$try` is reported twice, for the variable and for the member.

A type or an interface that the file itself or a `declare global` declares passes under such a name,
also when an export gives it the name, `export type { Own as anyError }`: a type is no value. The import
of one from another file is reported.

In a file linted without types each occurrence is reported that the syntax does not show to be a type,
the direct import from the package too: only the compiler can prove an origin. The message says to lint
the file with types.

### Imports it reports, although the package stands behind them

- the name from a file that hands it on as a value and not by an import or an export: with
  `export const $try = …`, or with `export default $try` behind it. Hand it on with
  `export { $try } from '…'`
- the third form with anything added: a type or a cast, a second variable in the same `const`, options of
  the `import()`, or a path that is no string in quotes, `` import(`…`) ``
- a use as a decorator, `@$try`, as the value of an enum, `Open = $try`, in `export = $try`, as the key of
  a method or of an abstract member in a class, `class Own { [$try]() {} }`, and as a spread child in JSX,
  `<a>{...$try}</a>`
- a helper from a file with an `export =`, such as `export = { $try }`, or with an export whose name is no
  identifier, `export { run as 'a-b' }`. An `export *` from the second kind of file hands the helper on
- an awaited `import(…)` of a `declare module`
- a helper beside an interface of the same name in the file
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
- a helper that code hands on by hand under another name: `const run = $try`, `export default $try`. The
  helper passes there, and none of the three rules follows `run` or the default import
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

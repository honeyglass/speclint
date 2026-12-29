# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it, and the rules about what they replace: the native `try` block
and the promise chain.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

`tryawait` and `trycause` take a function for `$try` by its imported name, whatever module it comes
from: the module is what `tryimport` reads. A function of that name in the file itself is another
one. They do not see a call through a namespace, `utils.$try(work())`.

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

`tryimport` reports the names `$try`, `trySync$` and `anyError` wherever they stand for something
else than the export of `@honeyglass/utils/ts`, the only entry of that package. It has no fix: an
import to add and a copy to delete are more than one place.

| Code                                                          | Message id |
| :------------------------------------------------------------ | :--------- |
| `import { $try } from './copy.ts'`, also with an alias        | `source`   |
| `import $try from './copy.ts'`, also with `* as $try`         | `source`   |
| `const { $try } = require('./copy.cjs')`, or `await import()` | `source`   |
| `import { parseJson as $try } from '@honeyglass/utils/ts'`    | `alias`    |
| `import * as $try from '@honeyglass/utils/ts'`                | `alias`    |
| `export * as $try from …`, whatever the source                | `reexport` |
| `function $try() {}`, a variable, a class or a parameter      | `declared` |
| `const { $try } = helpers`                                    | `declared` |
| `export { $try } from …`, or the export of an imported one    | `reexport` |

An import reported as `alias` is not reported again where it is exported, unless it is a helper under
the name of another, as in `import { trySync$ as $try }`.

`export * as $try` hands on a whole module and never the helper, so the re-export file may not hold it
either: there it is `alias` from the package and `source` from another module.

A type or an interface of such a name passes: it is no function and no variable.

### The option `reexport`

It names the one file that may re-export the helpers, such as `core/try.ts`: the end of its path, in
whole parts, written with `/` and with at least one folder. The schema refuses a file name alone,
since `index.ts` fits a file in every folder. A file in the root folder is named by its whole path,
`${import.meta.dirname}/index.ts`. Under Windows that value holds `\`, which the option has to write
as `/`.

An import counts as one from that file only when its source is a relative path or a `#…` import that
leads there. Every other source is reported: an alias such as `$lib/try`, `@/core/try` or
`~/core/try`, one that reads like a package, a URL, an absolute path, and one with a character that
ends or changes a path, such as `./copy.ts?/core/try.ts`.

A relative path is resolved from the linted file's folder. It may leave out the code ending, or have
the `.js` ending TypeScript allows for the file. For an index file, its folder is enough:

| Option          | Passes                                            | Reported          |
| :-------------- | :------------------------------------------------ | :---------------- |
| `core/try.ts`   | `../core/try.ts`, `../core/try.js`, `../core/try` | `../core/try.mts` |
| `core/index.ts` | `../core/index.ts`, `../core`                     | `../core.ts`      |

`../core` passes for `core/index.ts` also where a file `core.ts` stands beside the folder.

A `#…` import is looked up in the `imports` of the nearest `package.json` above the linted file, as
Node does it. A file behind a link is looked up from the place the link leads to. To make an import
pass, give its entry one string, the path of the file itself:

```json
{ "imports": { "#try": "./core/try.ts", "#*": "./*/index.ts" } }
```

With this `package.json`, `#try` passes for the option `core/try.ts`, and `#core` for `core/index.ts`.
A key may hold one `*`. Every `#…` import the rule cannot follow to the file is reported:

| Entry or `package.json`                                                  | Why it is reported                              |
| :----------------------------------------------------------------------- | :---------------------------------------------- |
| `"#try": { "types": "./core/try.ts", "default": "./dist/try.js" }`       | which condition holds depends on who loads it   |
| `"#try": ["./core/try.ts"]`                                              | a list may lead to more than one file           |
| `"#try": "./dist/core/try.js"`, or `"./core/try"`                        | it is another path than the file of the option  |
| `"#try": "core/try.ts"`, `"../core/try.ts"` or `null`                    | it leads to a package, or nowhere               |
| `"#try": "./core//try.ts"`, or a path with a sign such as `%` or `?`     | the path is not written out plainly             |
| no entry for the import, no `imports`, no `package.json`, or a broken one | it leads nowhere                                |

A `package.json` that is too long or nested too deep to be read counts as a broken one: the import is
reported, and the lint run goes on. A few files that Node refuses are read all the same, such as one
in UTF-16 or one whose `name` is no string; a program with such a file does not start.

The rule reads a `package.json` once per configuration that ESLint puts together for a file.

> [!WARNING]
> The answer stays as long as the `ESLint` instance lives. An editor that lints again with the same
> instance shows the old answer after a change to `package.json`: restart its ESLint server.

The rule does not read `paths` of `tsconfig.json` or the aliases of a bundler, which may send a `#…`
import elsewhere.

### What it does not see

- a copy under another name, `const attempt = …`, also where it is exported as `$try`
- what the re-export file hands on: in that file `import { copy } from …` with `export { copy as $try }`,
  and elsewhere `import { copy as $try } from '../core/try.ts'`, where the source alone counts
- a member: `helpers.$try(work())` on a namespace, and `const attempt = helpers.$try`
- `export * from …` and `module.exports = { $try }`. A file that imports the name from there
  is reported, but not where the line stands in the re-export file: that source is allowed
- `export default $try`, and its import under another name

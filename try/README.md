# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

`tryawait` and `trycause` take a function for `$try` by its imported name, whatever module it comes
from: the module is what `tryimport` reads. A function of that name in the file itself is another
one. They do not see a call through a namespace, `utils.$try(work())`.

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

## tryimport

`tryimport` reports the names `$try`, `trySync$` and `anyError` wherever they stand for something
else than the export of `@honeyglass/utils/ts`, the only entry of that package. It has no fix: an
import to add and a copy to delete are more than one place.

| Code                                                          | Message id |
| :------------------------------------------------------------ | :--------- |
| `import { $try } from './copy.ts'`, also with an alias        | `source`   |
| `import $try from './copy.ts'`, `import * as $try from …`     | `source`   |
| `const { $try } = require('./copy.cjs')`, or `await import()` | `source`   |
| `function $try() {}`, a variable, a class or a parameter      | `declared` |
| `const { $try } = helpers`                                    | `declared` |
| `export { $try } from …`, or the export of an imported one    | `reexport` |

A type or an interface of such a name passes: it is no function and no variable.

### The option `reexport`

It names the one file that may re-export the helpers, such as `core/try.ts`. The end of a path
counts, in whole parts and written with `/`. It is compared with two paths:

- the path of the linted file, which says whether this file may re-export
- the source of an import, without its ending, and with `/index` added where it names a folder

| Source of the import  | Is compared as                             | `core/try.ts` | `core/index.ts` |
| :-------------------- | :----------------------------------------- | :------------ | :-------------- |
| `../core/try.ts`      | the path it has from the linted file       | passes        | reported        |
| `../core/try.js`      | the same                                   | passes        | reported        |
| `#core/try.ts`        | its text without the first sign: `core/try` | passes        | reported        |
| `@app/core/try`       | `app/core/try`                             | passes        | reported        |
| `#core`, or `../core` | `core` and `core/index`                    | reported      | passes          |

The rule does not read where an alias points. A project with an alias therefore writes the part
that the alias and the file's path share: `lib/try.ts` for `$lib/try` and `src/lib/try.ts`. Where
they share nothing, such as `#helpers` for `core/try.ts`, the import is written as a relative path.
A package whose name ends the same way, such as `other/core/try`, passes too.

### What it does not see

- a copy under another name, `const attempt = …`, also where it is exported as `$try`
- a member: `helpers.$try(work())` on a namespace, and `const attempt = helpers.$try`
- `export * from …` and `module.exports = { $try }`; a file that imports the name from there is
  reported
- `export default $try`, and its import under another name

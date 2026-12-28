# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

Both rules take a function for `$try` by its imported name, whatever module it comes from. A
function of that name in the file itself is another one. They do not see a call through a namespace,
`utils.$try(work())`.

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

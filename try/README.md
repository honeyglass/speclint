# try

The rules about `$try` and `trySync$` of `@honeyglass/utils/ts`, which answer a failure as
`{ data, error }` instead of throwing it.

```ts
const { data } = await $try(work()); // reported: the error is lost
const { data, error } = await $try(work());
if (error !== null) throw error; // let through
```

`trycause` reports a call whose error is neither thrown nor the value of a property `cause`. It
follows the error through a declaration, such as `const run = await $try(work())` and
`const failed = run.error`. It takes a function for `$try` by its imported name, whatever module it
comes from.

It does not follow a result that leaves the declaration, and reports the call although the error may
be passed on later:

- an assignment, `run = await $try(work())`
- a rest element or a default, `const { data, ...rest }` and `const { error = null }`
- a result that is returned, passed to a function, or stands in an array, as in `Promise.all`

It does not see a call through a namespace, `utils.$try(work())`.

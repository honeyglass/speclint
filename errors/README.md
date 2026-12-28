# errors

The rules about the errors of the code: the original error is passed on whole, and what is thrown
says who acts next.

```ts
import { RefusalError } from '@honeyglass/utils/ts';

declare const error: Error;

const failed = `refresh failed: ${error.message}`; // reported: the stack and the cause are lost
const failure = new RefusalError({
  kind: 'retry',
  step: 'refresh',
  reason: 'the server did not answer',
  next: 'call again in a minute',
  cause: error, // let through
});
```

## errortext

`errortext` reports an error, or its `.message`, inside a template, a `+` or a `+=`. The type
decides, not the name: the built-in `Error`, a class or an interface that extends it, and a union,
an intersection or a type parameter that holds one. It looks through `?.`, `??`, `||`, `&&` and a
conditional, so `${error?.message ?? ''}` is reported too.

It lets these through:

- `this` and `this.message`, where an error class makes a text of itself
- the values of a tagged template: the tag gets the error whole

It does not see these:

- an error of the type `unknown` or `any`, such as the `error` of a `catch`
- a message that a variable took first, as in `const { message } = error`
- a call that makes the text, such as `String(error)` or `error.toString()`, and `error.stack`

## refusalthrow

`refusalthrow` reports a `throw` of anything but a new `RefusalError` or an error the code caught.

```ts
throw new Error('late'); // reported
throw new RefusalError(refusal); // let through
throw portRefused(port); // let through where it returns a RefusalError
```

It lets these through:

- `new C(…)`, where `C` has the name of one of the classes, also under an import alias, or extends one
- a call, also behind `await`, whose return type is one of the classes or extends one; each member of
  a union has to
- a call that returns `never`: it throws by itself, and this `throw` takes no value
- the error of a `catch`, and of `$try(work)` or `trySync$(work)`, also through a variable and in a
  nested function

It looks through a cast, a conditional, `??`, `||` and `&&`, where each side has to pass, and through a
`const`. So `throw new Error('late') as RefusalError` is reported.

It reports these, although the value may be right:

- a parameter, a property, or a `let` that holds a new `RefusalError`: the type decides for a call
  alone. Throw where the error is made, or return it and throw the call
- a call typed `any` or `unknown`
- a call that may answer `undefined`, also in `findRefusal() ?? new RefusalError(refusal)`
- the `cause` of a caught error, and the parameter of a `.catch` callback

It does not see these:

- `Promise.reject(…)`, `reject(…)` and `generator.throw(…)`: they are no `throw`
- another class under one of the names, such as `class RefusalError extends Error {}` in the project
  itself: names are compared, not the modules they come from
- the order of assignments: after `let failed = error; failed = 'text'`, a `throw failed` counts for
  both. `no-ex-assign` reports an assignment to the error of a `catch` itself

### The option `classes`

It names the classes that stand in place of `RefusalError`, and the message then names them. The
schema refuses an empty list, since the message could name nothing to throw.

The name that counts is the one the class is declared with, however a file exports or imports it:

| Declaration                                            | Name in the option                       |
| :----------------------------------------------------- | :--------------------------------------- |
| `export default class HttpError extends Error {}`      | `HttpError`                              |
| `const HttpError = class extends Error {}`             | `HttpError`, from the `const`            |
| `class Base extends Error {}`, exported as `HttpError` | `Base`                                   |
| `export default class extends Error {}`                | none: a call that returns it is reported |

A `new C(…)` also passes by the name `C` it is written with, or the one its module exports for an
import alias.

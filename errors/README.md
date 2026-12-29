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

`refusalthrow` reports a `throw` of anything but a `RefusalError` or an error the code caught. It asks
the type of each value the `throw` can take.

```ts
throw new Error('late'); // reported
throw new RefusalError(refusal); // let through
throw portRefused(port); // let through where it returns a RefusalError
if (error !== null) throw error; // let through where `error` is a `RefusalError | null`
```

It lets these through:

- any value whose type is one of the classes or extends one, such as a call, a parameter, a property or
  a variable; each member of a union has to, and a type parameter counts by its constraint
- `new C(…)`, where `C` has the name of one of the classes, also under an import alias, or extends one
- the error of a `catch`, and of `$try(work)` or `trySync$(work)`, thrown again with no cast, also
  through a variable and in a nested function

The rule looks past a `const` without an annotation, and into a conditional, `??`, `||` and `&&`. Each
side has to pass by itself; of an `&&` whose type fits, only the right side has to. The left side of
`??` counts without `null` and `undefined`, and the left side of `||` without its falsy values. Here
`cached` is a `RefusalError`, and `error` is a caught error:

```ts
throw isLate ? cached : { ...cached }; // reported: the copy is no `RefusalError`
throw found ? cached : fail('not found'); // reported, where `fail` returns `never`
throw findRefusal() ?? error; // let through
```

The same holds for a branch behind a `const`. A check on a `const` that holds a conditional, `??` or `||`
takes out only `null` and `undefined`. Any other wrong side of these stays in after every check, since
TypeScript compares objects by their shape: it gives the copy above the type `RefusalError`, and after a
type guard for one class it also drops another class with the same members. Annotate the `const` and
check it with `instanceof`:

```ts
const found = isLate ? cached : null;
if (found !== null) throw found; // let through

const failed = isLate ? cached : new Error('late');
if (failed instanceof RefusalError) throw failed; // reported

const failure: Error = isLate ? cached : new Error('late');
if (failure instanceof RefusalError) throw failure; // let through
```

A cast or an annotation states the type of the `throw`. Behind one that does not fit, no `new C(…)` and
no caught error passes:

```ts
throw new RefusalError(refusal) as Error; // reported
throw error as Error; // reported, in a `catch` too
throw error; // instead
```

The annotation `unknown` is the one exception, for a caught error that is thrown later. A variable with
it passes when every value it is assigned is a caught error, the one of its declaration included. A
parameter with it is reported, since its first value comes from the caller. Keep the error in a
variable of its own instead, declared without a value:

```ts
let last: unknown;
try {
  await work();
} catch (error) {
  last = error;
}
throw last; // let through; reported after `let last: unknown = null` or `last = new Error('late')`
```

A value typed `never` is reported: a name of which a check leaves nothing, and a call that returns
`never`. Such a call throws by itself, so write it without `throw`, or with `return` where TypeScript
would not see the end of the flow otherwise:

```ts
throw fail('late'); // reported: `fail` returns `never`
fail('late'); // instead
return fail('late'); // instead, where TypeScript asks for a `return`
```

It reports these, although the value may be right:

- a value typed `any`, `unknown` or `Error`, until a check such as `instanceof RefusalError` narrows it
- a value that may be `null`, `undefined` or `false`, until a check, `??` or `||` leaves that out
- a `const` with a branch, after a check that does take the wrong side out, such as `typeof` for a text,
  until the `const` has an annotation
- the `cause` of a caught error, and the parameter of a `.catch` callback

It does not see these:

- a wrong type: the rule believes the type, so `throw {} as RefusalError` passes. Without a branch it
  also believes the type a check leaves
- what stands behind a `let`, a property or a call: only its type counts, and of a `let` also whether
  it takes a caught error. So `let last = isLate ? error : new Error('late')` passes. With
  `class HttpError extends Error {}`, a function that returns `isLate ? new HttpError() : new Error()`
  can have the type `HttpError`, and a `throw` of its call then passes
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
| `export default class extends Error {}`                | none: a value of its type is reported    |

A `new C(…)` also passes by the name `C` it is written with, or the one its module exports for an
import alias.

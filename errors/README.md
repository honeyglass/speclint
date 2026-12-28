# errors

The rules about the errors of the code: the original error is passed on whole.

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

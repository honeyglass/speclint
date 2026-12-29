// The required type parameter keeps these signatures out of the check for `class X extends Error`.
interface ErrorConstructor {
  new <_>(): Refused<'unicorn/error-message: pass a message, as in new Error(\'what failed\').'>;
  new <_>(message: ''): Refused<'unicorn/error-message: the message is empty; say what failed.'>;
}
interface TypeErrorConstructor {
  new <_>(): Refused<'unicorn/error-message: pass a message to new TypeError().'>;
}
interface AggregateErrorConstructor {
  new <_>(errors: Iterable<unknown>): Refused<'unicorn/error-message: pass a message as the second argument.'>;
}
interface SuppressedErrorConstructor {
  new <_>(error: unknown, suppressed: unknown): Refused<'unicorn/error-message: pass a message as the third argument.'>;
}

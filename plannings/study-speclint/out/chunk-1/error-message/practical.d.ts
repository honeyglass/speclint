/// <reference lib="esnext.disposable" />
// The required type parameter keeps these signatures out of the check for `class X extends Error`.
// The last signature of each restates the library's, for InstanceType.
// IsAny does not intersect with M: under the constraint '' that is decided before M is known.
type IsAny<T> = boolean extends (T extends never ? true : false) ? true : false;
type IsEmpty<M> = IsAny<M> extends true ? false : [M] extends [''] ? true : false;

interface ErrorConstructor {
  new <_>(): Refused<'unicorn/error-message: pass a message, as in new Error(\'what failed\').'>;
  new <M extends ''>(message: M): IsEmpty<M> extends true ? Refused<'unicorn/error-message: the message is empty; say what failed.'> : Error;
  new (message?: string, options?: ErrorOptions): Error;
}
interface TypeErrorConstructor {
  new <_>(): Refused<'unicorn/error-message: pass a message to new TypeError().'>;
  new <M extends ''>(message: M): IsEmpty<M> extends true ? Refused<'unicorn/error-message: the message is empty; say what failed.'> : TypeError;
  new (message?: string, options?: ErrorOptions): TypeError;
}
interface RangeErrorConstructor {
  new <_>(): Refused<'unicorn/error-message: pass a message to new RangeError().'>;
  new <M extends ''>(message: M): IsEmpty<M> extends true ? Refused<'unicorn/error-message: the message is empty; say what failed.'> : RangeError;
  new (message?: string, options?: ErrorOptions): RangeError;
}
interface AggregateErrorConstructor {
  new <_>(errors: Iterable<unknown>): Refused<'unicorn/error-message: pass a message as the second argument.'>;
  new <M extends ''>(errors: Iterable<unknown>, message: M): IsEmpty<M> extends true ? Refused<'unicorn/error-message: the message is empty; say what failed.'> : AggregateError;
  new (errors: Iterable<any>, message?: string, options?: ErrorOptions): AggregateError;
}
interface SuppressedErrorConstructor {
  new <_>(error: unknown, suppressed: unknown): Refused<'unicorn/error-message: pass a message as the third argument.'>;
  new <M extends ''>(error: unknown, suppressed: unknown, message: M): IsEmpty<M> extends true ? Refused<'unicorn/error-message: the message is empty; say what failed.'> : SuppressedError;
  new (error: any, suppressed: any, message?: string): SuppressedError;
}

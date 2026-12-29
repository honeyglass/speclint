interface ErrorConstructor {
  [Symbol.hasInstance]<This>(this: This, value: This extends (message?: string) => Error ? Refused<'unicorn/prefer-error-is-error: use Error.isError(value).'> : unknown): boolean;
}
interface EvalErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is EvalError;
}
interface RangeErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is RangeError;
}
interface ReferenceErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is ReferenceError;
}
interface SyntaxErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is SyntaxError;
}
interface TypeErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is TypeError;
}
interface URIErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is URIError;
}
interface AggregateErrorConstructor {
  [Symbol.hasInstance](value: unknown): value is AggregateError;
}

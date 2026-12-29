interface ErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): Error;
}
interface EvalErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): EvalError;
}
interface RangeErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): RangeError;
}
interface ReferenceErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): ReferenceError;
}
interface SyntaxErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): SyntaxError;
}
interface TypeErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): TypeError;
}
interface URIErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new before the error constructor.'>;
  (message?: string, options?: ErrorOptions): URIError;
}

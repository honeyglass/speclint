interface ErrorConstructor {
  [Symbol.hasInstance](value: Refused<'unicorn/prefer-error-is-error: use Error.isError(value).'>): boolean;
}
interface TypeErrorConstructor {
  [Symbol.hasInstance](value: any): value is TypeError;
}

interface ErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new Error(message).'>;
}
interface TypeErrorConstructor {
  (message?: string): Refused<'unicorn/throw-new-error: write new TypeError(message).'>;
}

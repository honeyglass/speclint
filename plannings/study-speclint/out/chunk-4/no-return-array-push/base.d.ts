interface Array<T> {
  push(): number;
  push(...items: T[]): Refused<'unicorn/no-return-array-push: call push() as its own statement, then read array.length.'>;
  unshift(): number;
  unshift(...items: T[]): Refused<'unicorn/no-return-array-push: call unshift() as its own statement, then read array.length.'>;
}

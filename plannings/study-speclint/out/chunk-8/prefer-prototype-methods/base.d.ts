interface CallableFunction {
  apply<R extends never[]>(
    this: (start?: number, end?: number) => R,
    thisArg: ArrayLike<unknown>,
  ): Refused<'unicorn/prefer-prototype-methods: borrow the method from the prototype, as in Array.prototype.slice.'>;
}

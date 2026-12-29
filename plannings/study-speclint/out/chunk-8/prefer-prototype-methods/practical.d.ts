type IsAny<T> = 0 extends 1 & T ? true : false;

interface CallableFunction {
  apply<R extends never[]>(
    this: (start?: number, end?: number) => R,
    thisArg: ArrayLike<unknown>,
  ): IsAny<R> extends true
    ? any
    : [R] extends [never]
      ? never
      : Refused<'unicorn/prefer-prototype-methods: borrow the method from the prototype, as in Array.prototype.slice.'>;
}

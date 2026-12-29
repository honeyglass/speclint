interface Promise<T> {
  then<TResult1, TResult2, Self>(
    this: Self,
    onfulfilled: (value: T) => TResult1 | PromiseLike<TResult1>,
    onrejected: (reason: any) => TResult2 | PromiseLike<TResult2>,
  ): 0 extends 1 & Self ? Promise<TResult1 | TResult2> : keyof Self extends keyof Promise<unknown> ? Refused<'unicorn/prefer-then-catch: write .then(onFulfilled).catch(onRejected).'> : Promise<TResult1 | TResult2>;
  then<TResult1 = T, TResult2 = never>(
    onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2>;
}

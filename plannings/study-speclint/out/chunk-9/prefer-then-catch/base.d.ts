interface Promise<T> {
  then<TResult1, TResult2>(
    onfulfilled: (value: T) => TResult1 | PromiseLike<TResult1>,
    onrejected: (reason: any) => TResult2 | PromiseLike<TResult2>,
  ): Refused<'unicorn/prefer-then-catch: write .then(onFulfilled).catch(onRejected).'>;
}

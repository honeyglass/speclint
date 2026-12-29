interface Promise<T> {
  finally(onfinally: () => PromiseLike<unknown>): Refused<'unicorn/no-async-promise-finally: pass a function that is not async to Promise#finally().'>;
}

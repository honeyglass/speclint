declare const resolvedNothing: unique symbol;
interface ResolvedNothing {
  readonly [resolvedNothing]: true;
}
interface PromiseConstructor {
  resolve(): Promise<void> & ResolvedNothing;
}
interface Promise<T> {
  then(
    this: ResolvedNothing,
    onfulfilled: (...args: any[]) => unknown,
  ): Refused<'unicorn/prefer-promise-try: use Promise.try(fn).'>;
}

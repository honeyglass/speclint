// `G` is what a comparison of signatures erases to `any`, so a subclass that overrides push()
// with a number result still compiles. `& Number` keeps a member access on the result allowed.
type IsAny<T> = 0 extends 1 & T ? true : false;

interface Array<T> {
  push(): number;
  push<G>(item: G & T, ...rest: T[]):
    IsAny<G> extends true ? number : Refused<'unicorn/no-return-array-push: call push() as its own statement, then read array.length.'> & Number;
  push(...items: T[]): number;
  unshift(): number;
  unshift<G>(item: G & T, ...rest: T[]):
    IsAny<G> extends true ? number : Refused<'unicorn/no-return-array-push: call unshift() as its own statement, then read array.length.'> & Number;
  unshift(...items: T[]): number;
}

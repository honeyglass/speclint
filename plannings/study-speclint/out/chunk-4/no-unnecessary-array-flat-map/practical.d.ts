// Every branch of the callback answers one item that is no array, or nothing. A branch that
// answers a longer list needs the flatMap().
type IsAny<T> = 0 extends 1 & T ? true : false;
type Wrapped<R> = IsAny<R> extends true ? false
  : [R] extends [readonly [unknown] | readonly []]
    ? Extract<R, readonly [unknown]> extends never ? false
    : Extract<R, readonly [unknown]>[0] extends readonly unknown[] ? false : true
    : false;

interface Array<T> {
  flatMap<R extends readonly unknown[] | []>(callback: (value: T, index: number, array: T[]) => R):
    Wrapped<R> extends true
      ? Refused<'unicorn/no-unnecessary-array-flat-map: use map() or filter().map() instead of wrapping the item for flatMap().'>
      : R[number][];
}

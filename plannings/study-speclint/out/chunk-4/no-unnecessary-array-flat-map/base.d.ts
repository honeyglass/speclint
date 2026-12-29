type Wrapped<R> = Extract<R, readonly [unknown]> extends never ? false
  : Extract<R, readonly [unknown]>[0] extends readonly unknown[] ? false : true;
interface Array<T> {
  flatMap<R extends readonly unknown[] | []>(callback: (value: T, index: number, array: T[]) => R):
    Wrapped<R> extends true
      ? Refused<'unicorn/no-unnecessary-array-flat-map: use map() or filter().map() instead of wrapping the item for flatMap().'>
      : R[number][];
}

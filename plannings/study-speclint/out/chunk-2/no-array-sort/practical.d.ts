interface Array<T> {
  sort(compareFn?: (a: T, b: T) => number): Refused<'unicorn/no-array-sort: use Array#toSorted() instead of Array#sort().'>;
}

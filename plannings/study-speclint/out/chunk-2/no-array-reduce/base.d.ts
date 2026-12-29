interface Array<T> {
  reduce(callback: (previous: T, value: T, index: number, array: T[]) => T): Refused<'unicorn/no-array-reduce: use a for…of loop instead of Array#reduce().'>;
}

interface Array<T> {
  some<S extends T & (string | number | boolean)>(predicate: (value: T, index: number, array: T[]) => value is S): Refused<'unicorn/prefer-includes: use .includes(value).'>;
}

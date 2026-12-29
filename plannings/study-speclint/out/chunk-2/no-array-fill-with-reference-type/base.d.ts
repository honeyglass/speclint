interface Array<T> {
  fill<V extends object>(value: V, start?: number, end?: number): Refused<'unicorn/no-array-fill-with-reference-type: create each value with Array.from({ length }, () => …).'>;
}

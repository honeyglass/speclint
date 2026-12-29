interface Array<T> {
  flat<A>(this: A, depth: 1): Refused<'unicorn/no-unnecessary-array-flat-depth: call flat() without a depth; 1 is the default.'>;
}

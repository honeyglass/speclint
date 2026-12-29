interface Array<T> {
  flat<D extends number>(depth: D & (number extends D ? never : D extends 1 ? never : unknown)): Refused<'unicorn/no-magic-array-flat-depth: name the depth, or explain it with a comment.'>;
}

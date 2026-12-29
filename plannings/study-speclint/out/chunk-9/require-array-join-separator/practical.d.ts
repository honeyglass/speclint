interface Array<T> {
  join(): Refused<'unicorn/require-array-join-separator: pass the separator, as in join(",").'>;
  join(separator?: string): string;
}
interface ReadonlyArray<T> {
  join(): Refused<'unicorn/require-array-join-separator: pass the separator, as in join(",").'>;
  join(separator?: string): string;
}
interface CallableFunction {
  call(
    this: { (): Refused<'unicorn/require-array-join-separator: pass the separator, as in join(",").'> },
    thisArg: unknown,
  ): Refused<'unicorn/require-array-join-separator: pass the separator, as in join.call(list, ",").'>;
}

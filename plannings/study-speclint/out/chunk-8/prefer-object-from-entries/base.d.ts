interface Array<T> {
  reduce<I>(
    this: readonly (readonly [PropertyKey, unknown])[],
    callbackfn: (previousValue: any, currentValue: T, currentIndex: number, array: T[]) => unknown,
    initialValue: I & (keyof I extends never ? unknown : never),
  ): Refused<'unicorn/prefer-object-from-entries: use Object.fromEntries(pairs).'> | null;
}

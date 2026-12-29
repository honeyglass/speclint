interface ArrayConstructor {
  from<A extends { length: number }>(arrayLike: A & (keyof A extends 'length' ? unknown : never)): unknown[] & { readonly fromLength: true };
}
interface Array<T> {
  fill(this: { readonly fromLength: true }, value?: unknown): Refused<'unicorn/no-array-from-fill: pass a map function, as in Array.from({ length }, mapFunction).'>;
}

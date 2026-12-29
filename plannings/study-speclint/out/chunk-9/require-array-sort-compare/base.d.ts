/// <reference lib="es2023.array" />
interface Array<T> {
  sort(): Refused<'unicorn/require-array-sort-compare: pass a compare function to sort().'>;
  toSorted(): Refused<'unicorn/require-array-sort-compare: pass a compare function to toSorted().'>;
}

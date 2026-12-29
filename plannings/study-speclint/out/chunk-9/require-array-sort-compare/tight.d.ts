/// <reference lib="es2023.array" />
interface Array<T> {
  sort<Self>(this: Self): 0 extends 1 & Self ? Self : Refused<'unicorn/require-array-sort-compare: pass a compare function to sort().'>;
  sort(compareFn?: (a: T, b: T) => number): this;
  toSorted<Self>(this: Self): 0 extends 1 & Self ? T[] : Refused<'unicorn/require-array-sort-compare: pass a compare function to toSorted().'>;
  toSorted(compareFn?: (a: T, b: T) => number): T[];
}

/// <reference lib="es2023.array" />
type UseMathMinMax = Refused<'unicorn/no-array-sort-for-min-max: use Math.min(...array) or Math.max(...array).'>;
type SortedNumbers = { readonly 0: UseMathMinMax; at(index: 0 | -1): UseMathMinMax } & number[];

interface Array<T> {
  sort(this: number[], compareFn: (a: number, b: number) => number): SortedNumbers;
  toSorted(this: number[], compareFn: (a: number, b: number) => number): SortedNumbers;
}

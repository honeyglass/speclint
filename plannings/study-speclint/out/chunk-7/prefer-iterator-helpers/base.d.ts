/// <reference lib="es2025.iterator" />
export {};
declare const fromToArray: unique symbol;
type OnlyToArray<This> = typeof fromToArray extends keyof This ? unknown : never;
declare global {
  interface IteratorObject<T, TReturn, TNext> {
    toArray(): T[] & { readonly [fromToArray]?: true };
  }
  interface Array<T> {
    slice<This>(this: This & OnlyToArray<This>, start?: number, end?: number): Refused<'unicorn/prefer-iterator-helpers: use .drop() and .take() before .toArray().'>;
  }
}

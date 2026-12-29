/// <reference lib="es2025.iterator" />
export {};
declare const fromToArray: unique symbol;
type OnlyToArray<This> = typeof fromToArray extends keyof This ? unknown : never;
declare global {
  interface IteratorObject<T, TReturn, TNext> {
    toArray(): T[] & { readonly [fromToArray]?: true };
  }
  interface Array<T> {
    map<This, U>(this: This & OnlyToArray<This>, callback: (value: T, index: number) => U): Refused<'unicorn/prefer-iterator-to-array-at-end: call .map() on the iterator, then .toArray().'>;
    filter<This>(this: This & OnlyToArray<This>, callback: (value: T, index: number) => unknown): Refused<'unicorn/prefer-iterator-to-array-at-end: call .filter() on the iterator, then .toArray().'>;
    flatMap<This, U>(this: This & OnlyToArray<This>, callback: (value: T, index: number) => U[]): Refused<'unicorn/prefer-iterator-to-array-at-end: call .flatMap() on the iterator, then .toArray().'>;
  }
}

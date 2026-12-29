/// <reference lib="es2025.iterator" />
export {};
declare global {
  type FromToArray<T> = T[] & { readonly fromToArray: true };
  type ToArrayRefused = Refused<'unicorn/no-useless-iterator-to-array: pass the iterator itself, without .toArray().'>;
  interface IteratorObject<T, TReturn, TNext> { toArray(): FromToArray<T>; }
  interface SetConstructor { new <T>(values: FromToArray<T>): ToArrayRefused; }
  interface PromiseConstructor { all<T>(values: FromToArray<T>): ToArrayRefused; }
}

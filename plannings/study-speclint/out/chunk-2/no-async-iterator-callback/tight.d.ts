/// <reference lib="esnext.iterator" />
export {};

// The library declares these methods inside `declare global`, so the added signatures must too.
// Order per method: the boolean overload takes `any` and `never`, which also match PromiseLike;
// the library's signature comes last, so that ReturnType<typeof iterator.some> stays boolean.
declare global {
  interface IteratorObject<T, TReturn, TNext> {
    filter<S extends T>(predicate: (value: T, index: number) => value is S): IteratorObject<S, undefined, unknown>;
    filter(predicate: (value: T, index: number) => boolean): IteratorObject<T, undefined, unknown>;
    filter(predicate: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    filter(predicate: (value: T, index: number) => unknown): IteratorObject<T, undefined, unknown>;
    some(predicate: (value: T, index: number) => boolean): boolean;
    some(predicate: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    some(predicate: (value: T, index: number) => unknown): boolean;
    every(predicate: (value: T, index: number) => boolean): boolean;
    every(predicate: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    every(predicate: (value: T, index: number) => unknown): boolean;
    find<S extends T>(predicate: (value: T, index: number) => value is S): S | undefined;
    find(predicate: (value: T, index: number) => boolean): T | undefined;
    find(predicate: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    find(predicate: (value: T, index: number) => unknown): T | undefined;
  }
}

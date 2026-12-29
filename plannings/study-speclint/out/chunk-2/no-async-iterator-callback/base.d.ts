/// <reference lib="esnext.iterator" />
// The library declares these methods inside `declare global`, so the added signatures must too.
export {};

declare global {
  interface IteratorObject<T, TReturn, TNext> {
    filter(callback: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    some(callback: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    every(callback: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    find(callback: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
    forEach(callback: (value: T, index: number) => PromiseLike<unknown>): Refused<'unicorn/no-async-iterator-callback: iterator helpers do not await; use a for…of loop with await.'>;
  }
}

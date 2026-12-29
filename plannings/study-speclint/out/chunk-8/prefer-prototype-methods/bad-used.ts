declare const bar: ArrayLike<number>;
declare const foo: unknown;
{ const result: never[] = [].slice.apply(bar); }
{ const result: string = {}.toString.call(foo); }
{ const result: string = globalThis.toString.call(foo); }
export {};

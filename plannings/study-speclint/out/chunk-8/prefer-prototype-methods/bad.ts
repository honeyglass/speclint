declare const bar: ArrayLike<number>;
declare const foo: unknown;
declare const arrayLike: ArrayLike<number>;
declare const callback: (value: number) => void;
{ const array = [].slice.apply(bar); }
{ const type = {}.toString.call(foo); }
{ const type = globalThis.toString.call(foo); }
Reflect.apply([].forEach, arrayLike, [callback]);
export {};

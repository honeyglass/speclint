declare const bar: ArrayLike<number>;
declare const foo: unknown;
declare const arrayLike: ArrayLike<number>;
declare const callback: (value: number) => void;
declare const numbers: number[];
{ const array: number[] = Array.prototype.slice.apply(bar); }
{ const type: string = Object.prototype.toString.call(foo); }
Reflect.apply(Array.prototype.forEach, arrayLike, [callback]);
{ const maxValue: number = Math.max.apply(Math, numbers); }
export {};

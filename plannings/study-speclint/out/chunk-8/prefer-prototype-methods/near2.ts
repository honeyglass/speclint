declare const bar: ArrayLike<number>;
const none: never[] = [];
const a: never[] = none.slice.apply(bar);
const b: string = Object.prototype.toString.call(bar);
const c: number[] = Array.prototype.slice.call(bar);
declare const loose: () => any, stop: () => never;
const d: number = loose.apply(bar);
const e: number = stop.apply(bar);
export {};

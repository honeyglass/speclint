declare function foo(...values: any): number;
const a: number = Reflect.apply(foo, null, [42]);
const b: number = Reflect.apply(foo, globalThis, [42]);
const c = function (this: unknown): number { return Reflect.apply(foo, null, arguments); };
const d = function (this: unknown): number { return Reflect.apply(foo, this, arguments); };
export {};

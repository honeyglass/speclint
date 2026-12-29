declare const anything: any, list: number[], pair: [number, number], maybe: ((...values: number[]) => number) | undefined;
declare function foo(...values: number[]): number;
const a: number = Function.prototype.apply.call(foo, null, anything);
const b: number = Function.prototype.apply.call(foo, null, list);
const c: number = Function.prototype.apply.call(foo, null, pair);
const d: number | undefined = maybe?.apply(null, [1]);
const e = function (this: unknown): number | undefined { return maybe?.apply(null, arguments as any); };
const f: number = Reflect.apply(foo, null, pair);
export {};

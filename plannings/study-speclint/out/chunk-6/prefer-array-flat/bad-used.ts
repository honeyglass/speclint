declare const _: { flatten<T>(array: T[][]): T[] };
declare const lodash: typeof _;
declare const underscore: typeof _;
declare const array: any[];
export {};
{ const foo: any[] = array.flatMap(x => x); }
{ const foo: never[] = array.reduce((a, b) => a.concat(b), []); }
{ const foo: never[] = [].concat(...array); }
{ const foo: any = [].concat.apply([], array); }
{ const foo: any[] = Array.prototype.concat.apply([], array); }
{ const foo: any[] = Array.prototype.concat.call([], ...array); }
{ const foo: any[] = _.flatten(array); }
{ const foo: any[] = lodash.flatten(array); }
{ const foo: any[] = underscore.flatten(array); }

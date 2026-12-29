declare const _: { flatten<T>(array: T[][]): T[] };
declare const lodash: typeof _;
declare const underscore: typeof _;
declare const array: any[];
export {};
{ const foo = array.flatMap(x => x); }
{ const foo = array.reduce((a, b) => a.concat(b), []); }
{ const foo = [].concat(...array); }
{ const foo = [].concat.apply([], array); }
{ const foo = Array.prototype.concat.apply([], array); }
{ const foo = Array.prototype.concat.call([], ...array); }
{ const foo = _.flatten(array); }
{ const foo = lodash.flatten(array); }
{ const foo = underscore.flatten(array); }

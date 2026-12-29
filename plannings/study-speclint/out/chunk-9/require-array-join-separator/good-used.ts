export {};
declare const array: string[];
declare const arrayLike: ArrayLike<string>;
// #1
const a: string = array.join(',');
// #2
const b: string = array.join('|');
// #3
const c: string = Array.prototype.join.call(arrayLike, ',');
// #4
const d: string = [].join.call(arrayLike, ',');

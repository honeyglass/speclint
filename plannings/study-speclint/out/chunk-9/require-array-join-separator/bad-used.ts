export {};
declare const array: string[];
declare const arrayLike: ArrayLike<string>;
// #1
const a: string = array.join();
// #2
const b: string = Array.prototype.join.call(arrayLike);
// #3
const c: string = [].join.call(arrayLike);

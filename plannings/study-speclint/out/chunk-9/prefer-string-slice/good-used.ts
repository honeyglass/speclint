export {};
const str = 'hello world';
// #1
const a: string = str.slice(0, 5);
// #2
const b: string = str.slice(6, 11);
// #3
const c: string = str.slice(5, 0);
// #4
const d: string = str.slice(-5);

export {};
const str = 'hello world';
// #1
const a: string = str.substr(0, 5);
// #2
const b: string = str.substring(6, 11);
// #3
const c: string = str.substring(5, 0);

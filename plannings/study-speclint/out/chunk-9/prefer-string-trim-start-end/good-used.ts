export {};
declare const text: string;
// #1
const name: string = '  John  '.trimStart();
// #2
const value: string = text.trimEnd();
// #3
const str = '  hello world  ';
const a: string = str.trim();
const b: string = str.trimStart();
const c: string = str.trimEnd();

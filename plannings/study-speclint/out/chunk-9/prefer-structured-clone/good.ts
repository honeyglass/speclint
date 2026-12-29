export {};
declare const foo: { a: number };
// #1
const clone = structuredClone(foo);

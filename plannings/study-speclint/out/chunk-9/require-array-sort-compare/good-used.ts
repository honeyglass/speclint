/// <reference lib="es2023.array" />
export {};
// #1
const numbers = [3, 1, 10, 2, 20];
const a: number[] = numbers.toSorted((a, b) => a - b);
// #2
const b: number[] = [5, 10, 15, 2, 25].sort((a, b) => a - b);
// #3
const names = ['Alice', 'bob', 'Charlie'];
const c: string[] = names.sort((a, b) => a.localeCompare(b, undefined, {sensitivity: 'base'}));
// #4
const digits = [3, 1, 4, 1, 5, 9];
const d: number[] = digits.sort((a, b) => b - a);

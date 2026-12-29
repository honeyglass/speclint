/// <reference lib="es2023.array" />
declare const array: number[];
declare function compare(a: number, b: number): number;
const sorted = array.toSorted((a, b) => a - b);
const first: number | undefined = sorted[0];
const last: number | undefined = sorted.at(-1);
const named: number | undefined = array.toSorted(compare)[0];
let scores = array.toSorted((a, b) => a - b);
scores = [1, 2];
let ranked: number[] = array.toSorted((a, b) => a - b);
const second: number | undefined = array.toSorted((a, b) => a - b)[1];
export {};

/// <reference lib="es2023.array" />
declare const array: number[];
declare const iterable: Set<number>;
const sorted: number[] = array.toSorted();
const unique: number[] = [...iterable].toSorted();
const ascending: number[] = array.toSorted((a, b) => a - b);
export {};

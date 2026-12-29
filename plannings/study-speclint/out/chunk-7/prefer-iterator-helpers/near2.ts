/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
export {};
const all = iterator.toArray();
const head: number[] = all.slice(0, 2);
const length: number = all.length;

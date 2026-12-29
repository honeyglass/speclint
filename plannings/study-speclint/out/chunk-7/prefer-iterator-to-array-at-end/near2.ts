/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
export {};
const all = iterator.toArray();
const doubled: number[] = all.map(value => value * 2);
const odd: number[] = all.filter(value => value % 2 === 1);

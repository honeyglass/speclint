/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
const items = iterator.toArray();
const a: Set<number> = new Set(items);
const b: boolean = items.every(item => item > 0);
const c: number[] = [...items];
export {};

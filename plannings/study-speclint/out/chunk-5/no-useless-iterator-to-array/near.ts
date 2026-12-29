/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function take(value: number[]): void;
const items = iterator.toArray();
const a: Set<number> = new Set(items);
async function load() { const results: number[] = await Promise.all(items); }
take(iterator.toArray());
let list = iterator.toArray(); list = [1, 2];
const b: Set<number> = new Set(iterator.toArray().slice(1));
const c: number[] = Array.from(items);
export {};

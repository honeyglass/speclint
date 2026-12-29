/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function fn(element: number): boolean;
const set: Set<number> = new Set(iterator);
async function a() { const results: number[] = await Promise.all(iterator); }
const items: number[] = [...iterator];
const b: boolean = iterator.every(element => element > 0);
const c: boolean = iterator.toArray().every(fn);
const d: number[] = iterator.toArray().filter(fn);
export {};

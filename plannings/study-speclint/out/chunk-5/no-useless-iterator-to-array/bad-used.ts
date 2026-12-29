/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function call(...values: number[]): void;
declare function fn(element: number): boolean;
const set: Set<number> = new Set(iterator.toArray());
async function a() { const results: number[] = await Promise.all(iterator.toArray()); }
for (const item of iterator.toArray());
function * foo() { yield * iterator.toArray(); }
const items: number[] = [...iterator.toArray()];
call(...iterator.toArray());
const all: boolean = iterator.toArray().every(element => element > 0);
export {};

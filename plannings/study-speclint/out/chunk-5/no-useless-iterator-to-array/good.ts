/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function call(...values: number[]): void;
declare function fn(element: number): boolean;
{ const set = new Set(iterator); const s: Set<number> = set; }
async function a() { const results: number[] = await Promise.all(iterator); }
for (const item of iterator);
function * foo() { yield * iterator; }
{ const items: number[] = [...iterator]; }
call(...iterator);
{ const a: boolean = iterator.every(element => element > 0); }
{ const b: boolean = iterator.toArray().every(fn); }
{ const c: number[] = iterator.toArray().filter(fn); }
export {};

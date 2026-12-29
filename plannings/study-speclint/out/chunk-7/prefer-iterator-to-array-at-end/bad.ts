/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function makeVector(): { toArray(): number[] };
{ const result = iterator.toArray().map(element => element * 2); }
{ const result = iterator.toArray().filter(element => element > 1); }
{ const result = iterator.toArray().flatMap(element => [element, element]); }
{ const result = makeVector().toArray().map(element => element * 2); }
export {};

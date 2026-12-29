/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare function makeVector(): { toArray(): number[] };
const a: number[] = iterator.toArray().map(element => element * 2);
const b: number[] = iterator.toArray().filter(element => element > 1);
const c: number[] = iterator.toArray().flatMap(element => [element, element]);
const d: number[] = makeVector().toArray().map(element => element * 2);
export { a, b, c, d };

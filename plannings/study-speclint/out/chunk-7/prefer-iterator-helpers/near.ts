/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare const count: number;
declare function take(value: number[]): void;
export {};
const all = iterator.toArray(); const page: number[] = all.slice(20, 30);
const copy: number[] = iterator.toArray().slice();
const tail: number[] = iterator.toArray().slice(-3);
const some: number[] = iterator.toArray().slice(0, count);
take(iterator.toArray());
let list = iterator.toArray(); list = [1, 2];
const most: number[] = iterator.toArray().slice(0, -1);

/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare const double: (element: number) => number;
declare function take(value: number[]): void;
export {};
const all = iterator.toArray(); const doubled: number[] = all.map(element => element * 2);
const rest = iterator.toArray(); const large: number[] = rest.filter(element => element > 1);
const mapped: number[] = iterator.toArray().map(double);
const kept: number[] = iterator.toArray().filter(Boolean);
const shares: number[] = iterator.toArray().map((element, index, list) => element / list.length);
const flat: number[] = iterator.toArray().flatMap(element => element > 1 ? [element] : []);
take(iterator.toArray());

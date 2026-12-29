/// <reference lib="es2025.iterator" />
declare const array: number[];
declare const map: Map<string, number>;
declare const set: Set<string>;
declare function take(value: Iterable<[string, number]>): void;
export {};
const iterator = array.values(); const first: number | undefined = iterator.next().value;
const doubled: number[] = array.values().map(value => value * 2).toArray();
take(map.entries());
const entries = map.entries(); const pairs: [string, number][] = [...entries];
let names: Iterable<string> = set.values(); names = set;
const items = set.keys(); const text: string[] = Array.from(items);
const indexed: [number, number][] = [...array.entries()];

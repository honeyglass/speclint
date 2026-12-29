/// <reference lib="es2025.iterator" />
declare const map: Map<string, {id: number}>, id: number, text: string, pattern: RegExp;
declare const iterator: IteratorObject<number>;
[...map.values()].find(value => value.id === id);
iterator.toArray().slice(20, 30);
[...text.matchAll(pattern)].slice(0, 10);
export {};

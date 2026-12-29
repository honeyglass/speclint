/// <reference lib="es2025.iterator" />
declare const map: Map<string, {id: number}>, id: number, text: string, pattern: RegExp;
declare const iterator: IteratorObject<number>;
map.values().find(value => value.id === id);
iterator.drop(20).take(10).toArray();
text.matchAll(pattern).take(10).toArray();
export {};

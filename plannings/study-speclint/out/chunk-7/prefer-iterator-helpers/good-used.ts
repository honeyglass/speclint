/// <reference lib="es2025.iterator" />
declare const map: Map<string, {id: number}>, id: number, text: string, pattern: RegExp;
declare const iterator: IteratorObject<number>;
export {};
const a: {id: number} | undefined = map.values().find(value => value.id === id);
const b: number[] = iterator.drop(20).take(10).toArray();
const c: RegExpExecArray[] = text.matchAll(pattern).take(10).toArray();

/// <reference lib="es2025.iterator" />
declare const map: Map<string, {id: number}>, id: number, text: string, pattern: RegExp;
declare const iterator: IteratorObject<number>;
const a: {id: number} | undefined = [...map.values()].find(value => value.id === id);
const b: number[] = iterator.toArray().slice(20, 30);
const c: RegExpExecArray[] = [...text.matchAll(pattern)].slice(0, 10);
export { a, b, c };

interface Value { id: number; active: boolean; children: Value[] }
declare const array: Value[];
declare const condition: boolean;
declare const value: string;
const a: number[] = array.map(value => value.id);
const b: number[] = array.filter(value => value.active).map(value => value.id);
const c: Value[] = array.filter(value => value.active);
const d: Value[] = array.flatMap(value => value.children);
const e: number[] = array.flatMap(value => [value.id, value.id * 2]);
const f: number[] = array.flatMap(() => Math.random() ? 1 : [2, 3]);
const g: string[] = array.flatMap(() => condition ? value : []);
export {};

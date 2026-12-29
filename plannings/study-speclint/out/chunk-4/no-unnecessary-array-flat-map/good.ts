interface Value { id: number; active: boolean; children: Value[] }
declare const array: Value[];
declare const condition: boolean;
declare const value: string;
const a: number[] = array.map(value => value.id);
const b: number[] = array.filter(value => value.active).map(value => value.id);
const c: Value[] = array.filter(value => value.active);
const d: number[] = array.filter(value => value.active).map(value => value.id);
const e: Value[] = array.flatMap(value => value.children);
const f: (Value | number)[] = array.flatMap(value => [value, value.id * 2]);
const g: number[] = array.flatMap(() => Math.random() ? 1 : [2, 3]);
const h: string[] = array.flatMap(() => condition ? value : []);
export { a, b, c, d, e, f, g, h };

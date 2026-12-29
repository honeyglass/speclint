interface Value { id: number; active: boolean; children: Value[] }
declare const array: Value[];
declare const condition: boolean;
declare const value: string;
const ids: number[] = array.flatMap(value => [value.id]);
const ids2: number[] = array.filter(value => value.active).flatMap(value => [value.id]);
const active: Value[] = array.flatMap(value => value.active ? [value] : []);
const ids3: number[] = array.flatMap(value => value.active ? [value.id] : []);
const values: number[] = array.flatMap(() => Math.random() ? [1] : [2, 3]);
const strings: string[] = array.flatMap(() => condition ? [value] : []);
export { ids, ids2, active, ids3, values, strings };

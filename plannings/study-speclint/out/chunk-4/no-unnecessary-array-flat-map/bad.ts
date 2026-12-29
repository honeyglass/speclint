interface Value { id: number; active: boolean; children: Value[] }
declare const array: Value[];
declare const condition: boolean;
declare const value: string;
const ids = array.flatMap(value => [value.id]);
const ids2 = array.filter(value => value.active).flatMap(value => [value.id]);
const active = array.flatMap(value => value.active ? [value] : []);
const ids3 = array.flatMap(value => value.active ? [value.id] : []);
const values = array.flatMap(() => Math.random() ? [1] : [2, 3]);
array.flatMap(() => condition ? [value] : []);
export { ids, ids2, active, ids3, values };

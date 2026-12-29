declare const numbers: number[];
declare const names: readonly string[];
declare class Table { sort(key: string): Table; }
declare const table: Table;
const a: number[] = numbers.toSorted((x, y) => x - y);
const b: string[] = names.toSorted();
const c: Table = table.sort('name');
numbers.sort((x, y) => x - y);
const d: number[] = numbers.slice().map(x => x * 2);
const e: number = numbers.length;
function order<T>(list: T[], compare: (left: T, right: T) => number): T[] { return list.toSorted(compare); }
const f: number[] = order(numbers, (x, y) => y - x);
const g: number[] = numbers.filter(x => x > 0).toSorted();
export { a, b, c, d, e, f, g };

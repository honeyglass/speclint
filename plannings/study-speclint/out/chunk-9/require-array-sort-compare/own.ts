declare const numbers: number[];
declare const names: string[];
declare class Table { sort(): Table; }
declare const table: Table;
declare const maybeCompare: ((x: number, y: number) => number) | undefined;
const compare = (x: number, y: number): number => x - y;
const a: number[] = numbers.sort((x, y) => x - y);
const b: string[] = names.toSorted((x, y) => x.localeCompare(y));
const c: Table = table.sort();
const d: number[] = numbers.sort(compare);
const e: number[] = [...numbers].sort(compare);
const f: number[] = numbers.sort(maybeCompare);
const g: number[] = numbers.toSorted(compare).slice(0, 3);
export { a, b, c, d, e, f, g };

declare const items: string[];
declare const counts: number[];
class Log extends Array<string> { override push(...lines: string[]): number { super.push(...lines); return this.length; } }
const a: string = items.push('x').toFixed(0);
const b: unknown[] = items;
const c: number = new Log().length;
items.push('x');
void items.unshift('x');
void (<E>(list: E[], value: E) => { const d: string = list.push(value).toFixed(); });
const e: (...values: number[]) => number = counts.push.bind(counts);
let f: ReturnType<typeof counts.push> = 1;
const g: number = counts.unshift.apply(counts, [1, 2]);
export {};

interface Item { on: boolean; tags: string[] }
declare const bar: Item[];
declare const others: string[][];
declare function take(value: string[][]): void;
const groups = bar.map(item => item.tags);
const a: string[] = groups.flat();
take(bar.map(item => item.tags));
let rows = bar.map(item => item.tags); rows = others;
const b: string[] = bar.filter(item => item.on).flatMap(item => item.tags);
const active = bar.filter(item => item.on);
const c: string[] = active.flatMap(item => item.tags);
export {};

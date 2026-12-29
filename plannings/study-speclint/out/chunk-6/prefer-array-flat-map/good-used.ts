interface Item { isUnicorn: boolean; name: string; alias: string }
declare global { interface Array<T> { foo(): T[] } }
declare const bar: Item[][] & Item[];
declare const list: Item[];
declare function unicorn(element: unknown): string[];
export {};
const a: string[] = list.flatMap(element => unicorn(element));
const b: string[] = list.flatMap(element => element.isUnicorn ? [element.name, element.alias] : []);
const c: string[] = list.map(element => unicorn(element)).flat(2);
const d: string[] = list.map(element => unicorn(element)).foo().flat();
const e: string[][] = bar.flat().map(element => unicorn(element));

interface Item { isUnicorn: boolean; name: string; alias: string }
declare global { interface Array<T> { foo(): T[] } }
declare const bar: Item[][] & Item[];
declare const list: Item[];
declare function unicorn(element: unknown): string[];
export {};
{ const foo = list.flatMap(element => unicorn(element)); }
{ const foo = list.flatMap(element => element.isUnicorn ? [element.name, element.alias] : []); }
{ const foo = list.map(element => unicorn(element)).flat(2); }
{ const foo = list.map(element => unicorn(element)).foo().flat(); }
{ const foo = bar.flat().map(element => unicorn(element)); }

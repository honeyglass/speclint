interface Item { isUnicorn: boolean; name: string; alias: string }
declare const bar: Item[];
declare function unicorn(element: Item): string[];
export {};
{ const foo: string[] = bar.map(element => unicorn(element)).flat(); }
{ const foo: string[] = bar.map(element => unicorn(element)).flat(1); }
{ const foo: string[] = bar
	.filter(element => element.isUnicorn)
	.flatMap(element => [element.name, element.alias]); }

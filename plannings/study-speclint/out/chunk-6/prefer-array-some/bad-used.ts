/// <reference lib="es2023.array" />
interface Item { isRainbow: boolean }
declare const array: number[];
declare const unicorns: Item[];
declare const bar: string;
declare const baz: string;
declare function isUnicorn(element: number): boolean;
export {};
{ const hasUnicorn: boolean = array.filter(element => isUnicorn(element)).length > 0; }
{ const hasUnicorn: boolean = array.filter(element => isUnicorn(element)).length !== 0; }
{ const hasUnicorn: boolean = array.find(element => isUnicorn(element)) !== undefined; }
{ const hasUnicorn: boolean = array.find(element => isUnicorn(element)) != null; }
if (array.find(element => isUnicorn(element))) {
	// …
}
{
	const found = array.find(item => item > 2);
	const result: boolean = Boolean(found);
}
{ const foo: string = unicorns.find(unicorn => unicorn.isRainbow) ? bar : baz; }
{ const hasUnicorn: boolean = array.findLast(element => isUnicorn(element)) !== undefined; }
{ const hasUnicorn: boolean = array.findLast(element => isUnicorn(element)) != null; }
{ const hasUnicorn: boolean = array.findIndex(element => isUnicorn(element)) !== -1; }
{ const hasUnicorn: boolean = array.findLastIndex(element => isUnicorn(element)) !== -1; }
{ const foo: string = unicorns.findLast(unicorn => unicorn.isRainbow) ? bar : baz; }

/// <reference lib="es2023.array" />
interface Item { isRainbow: boolean }
declare const array: number[];
declare const unicorns: Item[];
declare const bar: string;
declare const baz: string;
declare function isUnicorn(element: number): boolean;
export {};
{ const hasUnicorn = array.filter(element => isUnicorn(element)).length > 0; }
{ const hasUnicorn = array.filter(element => isUnicorn(element)).length !== 0; }
{ const hasUnicorn = array.find(element => isUnicorn(element)) !== undefined; }
{ const hasUnicorn = array.find(element => isUnicorn(element)) != null; }
if (array.find(element => isUnicorn(element))) {
	// …
}
{
	const found = array.find(item => item > 2);
	Boolean(found);
}
{ const foo = unicorns.find(unicorn => unicorn.isRainbow) ? bar : baz; }
{ const hasUnicorn = array.findLast(element => isUnicorn(element)) !== undefined; }
{ const hasUnicorn = array.findLast(element => isUnicorn(element)) != null; }
{ const hasUnicorn = array.findIndex(element => isUnicorn(element)) !== -1; }
{ const hasUnicorn = array.findLastIndex(element => isUnicorn(element)) !== -1; }
{ const foo = unicorns.findLast(unicorn => unicorn.isRainbow) ? bar : baz; }

interface Item { isRainbow: boolean }
declare const array: number[];
declare const unicorns: Item[];
declare const bar: string;
declare const baz: string;
declare function isUnicorn(element: number): boolean;
export {};
{ const hasUnicorn = array.some(element => isUnicorn(element)); }
if (array.some(element => isUnicorn(element))) {
	// …
}
{
	const found = array.some(item => item > 2);
	Boolean(found);
}
{ const foo = unicorns.some(unicorn => unicorn.isRainbow) ? bar : baz; }
{ const hasUnicorn = array.some(element => isUnicorn(element)); }
{ const hasUnicorn = array.some(element => isUnicorn(element)); }
{ const hasUnicorn = array.some(element => isUnicorn(element)); }
{ const hasUnicorn = array.some(element => isUnicorn(element)); }
{ const foo = unicorns.some(unicorn => unicorn.isRainbow) ? bar : baz; }

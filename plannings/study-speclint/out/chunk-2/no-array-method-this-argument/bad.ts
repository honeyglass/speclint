declare const bar: string[];
declare const baz: { unicorn(element: string): number };
declare function isUnicorn(element: string): boolean;
{
	const foo = bar.find(element => isUnicorn(element), baz);
}
{
	const foo = bar.map(function (this: typeof baz, element) {
		return this.unicorn(element);
	}, baz);
}
export {};

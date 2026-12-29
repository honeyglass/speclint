declare const bar: string[];
declare const baz: { unicorn(element: string): number };
declare function isUnicorn(element: string): boolean;
{
	const foo: string | undefined = bar.find(element => isUnicorn(element), baz);
}
{
	const foo: number[] = bar.map(function (this: typeof baz, element) {
		return this.unicorn(element);
	}, baz);
}
export {};

declare const bar: string[];
declare const baz: { unicorn(element: string): number };
declare function isUnicorn(element: string): boolean;
{
	const foo = bar.find(element => isUnicorn(element));
}
{
	const foo = bar.map(element => {
		return baz.unicorn(element);
	});
}
{
	const foo = bar.map(function (this: typeof baz, element: string) {
		return this.unicorn(element);
	}.bind(baz));
}
export {};

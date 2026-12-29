declare const foo: { bar: number; baz: number };
{
	const set: Set<string> = new Set([
		'foo',
		'bar',
	]);
}
{
	const foo = 2;
	const set: Set<number> = new Set([foo, 3]);
}
{
	const set: Set<number> = new Set([foo.bar, foo.baz]);
}
export {};

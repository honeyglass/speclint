declare const foo: { bar: number; baz: number };
{
	const set: Set<string> = new Set([
		'foo',
		'bar',
		'foo',
	]);
}
{
	const foo = 2;
	const set: Set<number> = new Set([foo, 2]);
}
{
	const set: Set<number> = new Set([foo.bar, foo.bar]);
}
export {};

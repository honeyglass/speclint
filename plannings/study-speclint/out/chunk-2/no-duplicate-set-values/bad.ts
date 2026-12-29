declare const foo: { bar: number; baz: number };
{
	const set = new Set([
		'foo',
		'bar',
		'foo',
	]);
}
{
	const foo = 2;
	const set = new Set([foo, 2]);
}
{
	const set = new Set([foo.bar, foo.bar]);
}
export {};

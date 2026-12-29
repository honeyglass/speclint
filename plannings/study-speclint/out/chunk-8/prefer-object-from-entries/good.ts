declare const pairs: [string, number][];
{ const object = Object.fromEntries(pairs); }
{
	const object = pairs.reduce(
		(object, [key, value]) => ({...object, [key]: value}),
		Object.create(null)
	);
}
{ const object = Object.fromEntries(pairs); }
export {};

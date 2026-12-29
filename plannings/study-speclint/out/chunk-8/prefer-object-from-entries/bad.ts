declare const pairs: [string, number][];
declare const _: { fromPairs(pairs: [string, number][]): Record<string, number> };
declare const utils: { fromPairs(pairs: [string, number][]): Record<string, number> };
{
	const object = pairs.reduce(
		(object, [key, value]) => ({...object, [key]: value}),
		{}
	);
}
{
	const object = pairs.reduce(
		(object, [key, value]) => Object.assign(object, {[key]: value}),
		{}
	);
}
{
	const object: Record<string, number> = {};
	for (const [key, value] of pairs) {
		object[key] = value;
	}
}
{ const object = _.fromPairs(pairs); }
{ const object = utils.fromPairs(pairs); }
export {};

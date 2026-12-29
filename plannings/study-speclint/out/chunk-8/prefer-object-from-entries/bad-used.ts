declare const pairs: [string, number][];
declare const _: { fromPairs(pairs: [string, number][]): Record<string, number> };
declare const utils: { fromPairs(pairs: [string, number][]): Record<string, number> };
{
	const result: {} = pairs.reduce(
		(object, [key, value]) => ({...object, [key]: value}),
		{}
	);
}
{
	const result: {} = pairs.reduce(
		(object, [key, value]) => Object.assign(object, {[key]: value}),
		{}
	);
}
{
	const result: Record<string, number> = {};
	for (const [key, value] of pairs) {
		result[key] = value;
	}
}
{ const result: Record<string, number> = _.fromPairs(pairs); }
{ const result: Record<string, number> = utils.fromPairs(pairs); }
export {};

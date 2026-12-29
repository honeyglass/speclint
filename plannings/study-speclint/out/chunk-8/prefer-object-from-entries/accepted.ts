// Accepted by the ESLint rule (the callback does more than set one key), not an example of the docs.
export {};
declare const pairs: [string, number][];
const groups: Record<string, number[]> = pairs.reduce(
	(groups: Record<string, number[]>, [key, value]) => {
		(groups[key] ??= []).push(value);
		return groups;
	},
	{},
);

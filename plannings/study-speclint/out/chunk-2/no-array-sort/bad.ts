declare const array: number[];
declare const iterable: Set<number>;
{
	const sorted = [...array].sort();
}
{
	const sorted = [...iterable].sort();
}
{
	const sorted = [...array].sort((a, b) => a - b);
}
export {};

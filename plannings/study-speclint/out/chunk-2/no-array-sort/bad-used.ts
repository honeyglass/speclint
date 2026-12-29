declare const array: number[];
declare const iterable: Set<number>;
{
	const sorted: number[] = [...array].sort();
}
{
	const sorted: number[] = [...iterable].sort();
}
{
	const sorted: number[] = [...array].sort((a, b) => a - b);
}
export {};

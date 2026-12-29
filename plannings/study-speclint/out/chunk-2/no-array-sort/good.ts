/// <reference lib="es2023.array" />
declare const array: number[];
declare const iterable: Set<number>;
{
	const sorted = array.toSorted();
}
{
	const sorted = [...iterable].toSorted();
}
{
	const sorted = array.toSorted((a, b) => a - b);
}
export {};

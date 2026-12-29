/// <reference lib="es2023.array" />
declare const array: number[];
declare const items: { value: number }[];
{
	const minimum: number = Math.min(...array);
}
{
	const maximum: number = Math.max(...array);
}
{
	const sorted: number[] = array.toSorted((a, b) => a - b);
}
{
	const first: { value: number } | undefined = items.toSorted((a, b) => a.value - b.value)[0];
}
export {};

/// <reference lib="es2023.array" />
declare const array: number[];
{
	const minimum: number | undefined = array.sort((a, b) => a - b)[0];
}
{
	const minimum: number | undefined = array.toSorted((a, b) => a - b).at(0);
}
{
	const maximum: number | undefined = array.sort((a, b) => a - b).at(-1);
}
{
	const maximum: number | undefined = array.toSorted((a, b) => b - a)[0];
}
export {};

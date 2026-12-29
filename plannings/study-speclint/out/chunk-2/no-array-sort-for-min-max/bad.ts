/// <reference lib="es2023.array" />
declare const array: number[];
{
	const minimum = array.sort((a, b) => a - b)[0];
}
{
	const minimum = array.toSorted((a, b) => a - b).at(0);
}
{
	const maximum = array.sort((a, b) => a - b).at(-1);
}
{
	const maximum = array.toSorted((a, b) => b - a)[0];
}
export {};

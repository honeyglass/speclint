/// <reference lib="es2023.array" />
declare const array: string[];
declare const value: string;
{
	const result: string[] = array.length === 0 ? array : array.with(array.length - 1, value);
}
{
	const result: string[] = [...array, value];
}
export {};

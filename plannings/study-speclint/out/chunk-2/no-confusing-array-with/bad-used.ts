/// <reference lib="es2023.array" />
declare const array: string[];
declare const value: string;
{
	const result: string[] = array.with(-1, value);
}
{
	const result: string[] = array.with(array.length, value);
}
export {};

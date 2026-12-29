/// <reference lib="es2023.array" />
declare const array: string[];
declare const index: number;
declare const element: string;
array.splice(index, 1, element);
{
	const result = array.toSpliced(index, 1, element);
}
array.splice(-1, 0, element);
{
	const result = array.toSpliced(-1, 0, element);
}
export {};

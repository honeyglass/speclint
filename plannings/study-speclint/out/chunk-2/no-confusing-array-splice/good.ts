/// <reference lib="es2023.array" />
declare const array: string[];
declare const index: number;
declare const element: string;
array[index] = element;
{
	const result = array.with(index, element);
}
{
	const insertionIndex = Math.max(array.length - 1, 0);
	array.splice(insertionIndex, 0, element);
}
{
	const insertionIndex = Math.max(array.length - 1, 0);
	const result: string[] = array.toSpliced(insertionIndex, 0, element);
}
export {};

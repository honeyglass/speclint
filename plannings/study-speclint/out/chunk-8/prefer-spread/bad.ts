declare const set: Set<number>;
declare function foo(element: number): number;
declare const array1: number[];
declare const array2: number[];
declare const array: number[] & { toSpliced(): number[] };
Array.from(set).map(element => foo(element));
{ const copied = array1.concat(array2); }
{ const copy = array.slice(); }
{ const copy = array.slice(0); }
{ const copy = array.toSpliced(); }
{
	const result: number[] = [];
	for (const element of array) {
		result.push(element);
	}
}
export {};

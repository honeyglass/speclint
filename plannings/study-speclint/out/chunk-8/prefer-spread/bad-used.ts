declare const set: Set<number>;
declare function foo(element: number): number;
declare const array1: number[];
declare const array2: number[];
declare const array: number[] & { toSpliced(): number[] };
{ const result: number[] = Array.from(set).map(element => foo(element)); }
{ const result: number[] = array1.concat(array2); }
{ const result: number[] = array.slice(); }
{ const result: number[] = array.slice(0); }
{ const result: number[] = array.toSpliced(); }
{
	const result: number[] = [];
	for (const element of array) {
		result.push(element);
	}
}
export {};

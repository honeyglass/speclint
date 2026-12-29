/// <reference lib="es2025.iterator" />
declare const iterator: IteratorObject<number>;
declare const callback: (element: number, index: number, array: number[]) => number;
{ const result: number[] = iterator.map(element => element * 2).toArray(); }
{ const result: number[] = iterator.filter(element => element > 1).toArray(); }
{ const result: number[] = iterator.toArray().map(callback); }
{ const result: number[] = iterator.flatMap(element => [element, element]).toArray(); }
class Vector {
	toArray() {
		return [1, 2, 3];
	}
}
const vector = new Vector();
const result: number[] = vector.toArray().map(element => element * 2);
export { result };

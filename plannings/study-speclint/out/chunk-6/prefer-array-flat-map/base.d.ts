declare const mapped: unique symbol;
declare const filtered: unique symbol;
type Mapped<T> = T[] & { readonly [mapped]: true };
type Filtered<T> = T[] & { readonly [filtered]: true };
interface Array<T> {
	map<U>(callback: (value: T, index: number, array: T[]) => U, thisArg?: any): Mapped<U>;
	filter<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S, thisArg?: any): Filtered<S>;
	filter(predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any): Filtered<T>;
	flat(this: Mapped<unknown>, depth?: 1): Refused<'unicorn/prefer-array-flat-map: use .flatMap() instead of .map().flat().'>;
	flatMap(this: Filtered<unknown>, callback: (value: T, index: number, array: T[]) => unknown): Refused<'unicorn/prefer-array-flat-map: use one .flatMap() instead of .filter().flatMap().'>;
}

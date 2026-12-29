/// <reference lib="es2023.array" />
declare const found: unique symbol;
type Found = { readonly [found]: true };
interface Array<T> {
	find(predicate: (value: T, index: number, obj: T[]) => unknown, thisArg?: any): (T & Found) | undefined;
	findLast(predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any): (T & Found) | undefined;
}
interface BooleanConstructor {
	(value: Found | undefined): Refused<'unicorn/prefer-array-some: use .some() instead of testing the result of .find().'>;
}

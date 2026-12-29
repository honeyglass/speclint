/// <reference lib="es2023.array" />
declare const reversed: unique symbol;
type Reversed<T> = T[] & { readonly [reversed]: true };
interface Array<T> {
	reverse(): Reversed<T>;
	toReversed(): Reversed<T>;
	find(this: Reversed<unknown>, ...args: any[]): Refused<'unicorn/prefer-array-last-methods: use .findLast() on the array itself.'>;
	findIndex(this: Reversed<unknown>, ...args: any[]): Refused<'unicorn/prefer-array-last-methods: use .findLastIndex() on the array itself.'>;
	indexOf(this: Reversed<unknown>, ...args: any[]): Refused<'unicorn/prefer-array-last-methods: use .lastIndexOf() on the array itself.'>;
	reduce(this: Reversed<unknown>, ...args: any[]): Refused<'unicorn/prefer-array-last-methods: use .reduceRight() on the array itself.'>;
}

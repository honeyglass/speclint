type Filtered<T> = {
	readonly 0: Refused<'unicorn/prefer-array-find: use .find() or .findLast() instead of .filter().'>;
	shift(): Refused<'unicorn/prefer-array-find: use .find() instead of .filter().shift().'>;
	pop(): Refused<'unicorn/prefer-array-find: use .findLast() instead of .filter().pop().'>;
	at(index: 0 | -1): Refused<'unicorn/prefer-array-find: use .find() or .findLast() instead of .filter().at().'>;
	slice(start: -1): { readonly 0: Refused<'unicorn/prefer-array-find: use .findLast() instead of .filter().slice(-1)[0].'> } & T[];
} & T[];
interface Array<T> {
	filter<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S, thisArg?: any): Filtered<S>;
	filter(predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any): Filtered<T>;
}

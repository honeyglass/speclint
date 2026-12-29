declare const fromArray: unique symbol;
type FromArray<T> = T[] & { readonly [fromArray]: true };
interface ArrayConstructor {
	from<T>(items: Iterable<T> | ArrayLike<T>): FromArray<T>;
}
interface Array<T> {
	map<F extends (value: T, index: number, array: T[]) => unknown>(this: FromArray<unknown>, callback: F): 3 extends Parameters<F>['length']
		? ReturnType<F>[]
		: Refused<'unicorn/prefer-array-from-map: pass the mapping function to Array.from(items, mapper).'>;
}

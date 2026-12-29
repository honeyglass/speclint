declare const range: unique symbol;
type ArrayRange = any[] & { readonly [range]: true };
type RangeKeys = ArrayIterator<number> & { readonly [range]: true };
interface ArrayConstructor {
	(arrayLength: number): ArrayRange;
	new (arrayLength: number): ArrayRange;
	from(keys: RangeKeys): Refused<'unicorn/prefer-array-from-range: write Array.from({length}, (_, index) => index).'>;
}
interface Array<T> {
	keys(this: ArrayRange): RangeKeys;
}

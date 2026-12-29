interface Array<T> {
	flatMap(callback: <V>(value: V) => V): Refused<'unicorn/prefer-array-flat: use .flat() instead of .flatMap(x => x).'>;
	reduce(callback: (previous: never[], current: T) => Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.'>, initial: never[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of a concat reducer.'>;
	concat(this: never[], ...items: any[][]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.'>;
}
interface CallableFunction {
	apply(this: { (this: never[], ...items: any[][]): unknown }, thisArg: never[], args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
	apply(this: (...items: ConcatArray<any>[]) => any[], thisArg: never[], args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
	apply(this: (...items: ConcatArray<never>[]) => never[], thisArg: never[], args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
	call(this: (...items: ConcatArray<any>[]) => any[], thisArg: never[], ...args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.call().'>;
}

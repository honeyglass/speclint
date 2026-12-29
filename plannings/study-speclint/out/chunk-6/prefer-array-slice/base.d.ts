type Spliced<T> = {
	readonly 0: Refused<'unicorn/prefer-array-slice: use .slice() to read elements, not .splice().'>;
	at(index: number): Refused<'unicorn/prefer-array-slice: use .slice() to read elements, not .splice().'>;
} & T[];
interface Array<T> {
	splice(start: number): Spliced<T>;
}

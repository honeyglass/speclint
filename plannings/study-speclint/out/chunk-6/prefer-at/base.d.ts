type LastSlice<T> = {
	readonly 0: Refused<'unicorn/prefer-at: use .at(-1) instead of .slice(-1)[0].'>;
	pop(): Refused<'unicorn/prefer-at: use .at(-1) instead of .slice(-1).pop().'>;
	shift(): Refused<'unicorn/prefer-at: use .at(-1) instead of .slice(-1).shift().'>;
} & T[];
interface Array<T> {
	slice(start: -1): LastSlice<T>;
}

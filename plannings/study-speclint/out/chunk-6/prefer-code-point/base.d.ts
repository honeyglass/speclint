interface String {
	charCodeAt(index: number): Refused<'unicorn/prefer-code-point: use String#codePointAt() instead of String#charCodeAt().'> & {
		readonly toString: Refused<'unicorn/prefer-code-point: use String#codePointAt() instead of String#charCodeAt().'>;
	};
}
interface StringConstructor {
	fromCharCode(...codes: number[]): Refused<'unicorn/prefer-code-point: use String.fromCodePoint() instead of String.fromCharCode().'>;
}

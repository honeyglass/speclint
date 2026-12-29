interface BigIntConstructor {
	<N extends number>(value: number extends N ? never : N): Refused<'unicorn/prefer-bigint-literals: write the literal with the n suffix, such as 1n.'>;
	<S extends string>(value: string extends S ? never : S): Refused<'unicorn/prefer-bigint-literals: write the literal with the n suffix, such as 1n.'>;
}

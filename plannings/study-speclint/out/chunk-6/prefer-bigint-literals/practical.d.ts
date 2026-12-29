type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, Whole = T> = T extends unknown ? [Whole] extends [T] ? false : true : never;

interface BigIntConstructor {
  <V extends number | string>(value: V): IsAny<V> extends true ? bigint
    : [V] extends [never] ? bigint
    : true extends IsUnion<V> ? bigint
    : {} extends Record<V, 1> ? bigint
    : Refused<'unicorn/prefer-bigint-literals: write the literal with the n suffix, such as 1n.'>;
}

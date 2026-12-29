type Same<T, P> = 0 extends 1 & T ? never : [T] extends [P] ? T : never;
type CoercionRefused = Refused<'unicorn/no-useless-coercion: the value already has this type, use it directly.'>;
interface BooleanConstructor { <T>(value: Same<T, boolean>): CoercionRefused; }
interface StringConstructor { <T>(value: Same<T, string>): CoercionRefused; }
interface NumberConstructor { <T>(value: Same<T, number>): CoercionRefused; }
interface BigIntConstructor { <T>(value: Same<T, bigint>): CoercionRefused; }
interface String { toString(): CoercionRefused; }

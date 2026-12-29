type Exactly<T, P> = 0 extends 1 & T ? never : [T] extends [never] ? never : [T] extends [P] ? keyof T extends keyof P ? T : never : never;
interface BooleanConstructor {
  <T extends boolean>(value: T & Exactly<T, boolean>): Refused<'unicorn/no-useless-coercion: the value is a boolean already, use it directly.'>;
  <T>(value?: T): boolean;
}
interface StringConstructor {
  <T extends string>(value: T & Exactly<T, string>): Refused<'unicorn/no-useless-coercion: the value is a string already, use it directly.'>;
  (value?: any): string;
}
interface NumberConstructor {
  <T extends number>(value: T & Exactly<T, number>): Refused<'unicorn/no-useless-coercion: the value is a number already, use it directly.'>;
  (value?: any): number;
}
interface BigIntConstructor {
  <T extends bigint>(value: T & Exactly<T, bigint>): Refused<'unicorn/no-useless-coercion: the value is a bigint already, use it directly.'>;
  (value: bigint | boolean | number | string): bigint;
}
interface String {
  toString<T extends string>(this: T & Exactly<T, string>): Refused<'unicorn/no-useless-coercion: the value is a string already, use it directly.'>;
  toString(): string;
}

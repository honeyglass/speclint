declare const minResult: unique symbol;
declare const maxResult: unique symbol;
type MinNumber = number & { readonly [minResult]?: true };
type MaxNumber = number & { readonly [maxResult]?: true };
type HasKey<Value, Key extends symbol> = Value extends unknown
  ? 0 extends 1 & Value ? never : Key extends keyof Value ? true : never
  : never;
interface Math {
  min<Values extends number[]>(...values: Values): true extends HasKey<Values[number], typeof minResult>
    ? Refused<'unicorn/prefer-flat-math-min-max: pass all values to one Math.min() call.'> : MinNumber;
  max<Values extends number[]>(...values: Values): true extends HasKey<Values[number], typeof maxResult>
    ? Refused<'unicorn/prefer-flat-math-min-max: pass all values to one Math.max() call.'> : MaxNumber;
}

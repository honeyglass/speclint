type NeverArray<C> = 0 extends 1 & C ? never : C extends never[] ? unknown : never;
type Spread<A extends unknown[]> = number extends A['length'] ? unknown : never;
interface Array<T> {
  concat<A extends any[][]>(this: never[], ...items: A & Spread<A>): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.'>;
  concat(...items: ConcatArray<T>[]): T[];
  concat(...items: (T | ConcatArray<T>)[]): T[];
}
interface CallableFunction {
  apply<C>(this: { (this: never[], ...items: any[][]): unknown }, thisArg: C & NeverArray<C>, args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
  apply<C>(this: (...items: ConcatArray<any>[]) => any[], thisArg: C & NeverArray<C>, args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
  apply<C>(this: (...items: ConcatArray<never>[]) => never[], thisArg: C & NeverArray<C>, args: any[]): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.apply().'>;
  call<C, A extends any[]>(this: (...items: ConcatArray<any>[]) => any[], thisArg: C & NeverArray<C>, ...args: A & Spread<A>): Refused<'unicorn/prefer-array-flat: use .flat() instead of concat.call().'>;
}

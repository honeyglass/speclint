type IsUnion<T, All = T> = T extends unknown ? ([All] extends [T] ? false : true) : never;
type IsLiteral<T> = string extends T ? false : number extends T ? false : IsUnion<T> extends true ? false : T extends string | number ? true : false;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Includes<L extends readonly unknown[], V> = L extends readonly [infer H, ...infer R] ? (Same<H, V> extends true ? true : Includes<R, V>) : false;
type HasDuplicate<L extends readonly unknown[]> = L extends readonly [infer H, ...infer R] ? (IsLiteral<H> extends true ? (Includes<R, H> extends true ? true : HasDuplicate<R>) : HasDuplicate<R>) : false;

interface SetConstructor {
  new <const L extends readonly unknown[]>(values: L & (HasDuplicate<L> extends true ? unknown : never)): Refused<'unicorn/no-duplicate-set-values: remove the repeated value from the Set literal.'>;
}

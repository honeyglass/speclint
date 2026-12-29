type IsUnion<T, All = T> = T extends unknown ? ([All] extends [T] ? false : true) : never;
// One single string or number: a union, a template type and a branded primitive are not.
type IsLiteral<T> = [T] extends [object] ? false : string extends T ? false : number extends T ? false : IsUnion<T> extends true ? false : T extends string | number ? ({} extends Record<T, 1> ? false : true) : false;
type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Includes<L extends readonly unknown[], V> = L extends readonly [infer H, ...infer R] ? (Equal<H, V> extends true ? true : Includes<R, V>) : false;
type HasDuplicate<L extends readonly unknown[]> = L extends readonly [infer H, ...infer R] ? (IsLiteral<H> extends true ? (Includes<R, H> extends true ? true : HasDuplicate<R>) : HasDuplicate<R>) : false;

// Two required type parameters keep the signature out of the check for `class X extends Set<T>`.
interface SetConstructor {
  new <const L extends readonly unknown[], _>(values: L & (HasDuplicate<L> extends true ? unknown : never)): Refused<'unicorn/no-duplicate-set-values: remove the repeated value from the Set literal.'>;
}

type IsEmptyValue<V> = 0 extends 1 & V ? false : [V] extends [never] ? false : [V] extends [readonly never[]] ? true : [Extract<V, string>] extends [never] ? false : [Extract<V, string>] extends [''] ? true : false;
interface SetConstructor {
  new <V extends string | readonly unknown[] | undefined, U>(values: V & (IsEmptyValue<V> extends true ? unknown : never)): Refused<'unicorn/no-useless-collection-argument: drop the empty value or fallback.'>;
}
interface MapConstructor {
  new <V extends string | readonly unknown[] | undefined, U, W>(values: V & (IsEmptyValue<V> extends true ? unknown : never)): Refused<'unicorn/no-useless-collection-argument: drop the empty value or fallback.'>;
}
interface WeakSetConstructor {
  new <V extends string | readonly unknown[] | undefined, U>(values: V & (IsEmptyValue<V> extends true ? unknown : never)): Refused<'unicorn/no-useless-collection-argument: drop the empty value or fallback.'>;
}
interface WeakMapConstructor {
  new <V extends string | readonly unknown[] | undefined, U, W>(values: V & (IsEmptyValue<V> extends true ? unknown : never)): Refused<'unicorn/no-useless-collection-argument: drop the empty value or fallback.'>;
}

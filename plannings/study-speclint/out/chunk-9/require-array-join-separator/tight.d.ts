interface Array<T> {
  join<Self>(this: Self): 0 extends 1 & Self ? string : Refused<'unicorn/require-array-join-separator: pass the separator, as in join(",").'>;
  join(separator?: string): string;
}
interface ReadonlyArray<T> {
  join<Self>(this: Self): 0 extends 1 & Self ? string : Refused<'unicorn/require-array-join-separator: pass the separator, as in join(",").'>;
  join(separator?: string): string;
}

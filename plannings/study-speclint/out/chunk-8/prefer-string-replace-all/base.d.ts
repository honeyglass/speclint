declare const splitParts: unique symbol;
type SplitParts = string[] & { readonly [splitParts]: true };
interface String {
  split<S extends string>(separator: S extends '' ? never : S): SplitParts;
}
interface Array<T> {
  join(this: SplitParts, separator?: string): Refused<'unicorn/prefer-string-replace-all: use String#replaceAll().'>;
}

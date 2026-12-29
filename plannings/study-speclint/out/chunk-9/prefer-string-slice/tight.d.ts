interface String {
  substr<Self>(this: Self, from: number, length?: number): 0 extends 1 & Self ? string : Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substr().'>;
  substr(from: number, length?: number): string;
  substring<Self>(this: Self, start: number): 0 extends 1 & Self ? string : Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substring().'>;
  substring(start: number, end?: number): string;
}

interface String {
  substr(from: number, length?: number): Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substr().'>;
  substring(start: number, end?: number): Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substring().'>;
}

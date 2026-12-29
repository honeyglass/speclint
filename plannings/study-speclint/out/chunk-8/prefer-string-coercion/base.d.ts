interface Number {
  toString(): Refused<'unicorn/prefer-string-coercion: use String(value).'>;
}
interface BigInt {
  toString(): Refused<'unicorn/prefer-string-coercion: use String(value).'>;
}

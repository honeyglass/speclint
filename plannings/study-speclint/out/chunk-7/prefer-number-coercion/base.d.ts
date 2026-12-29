declare function parseFloat(string: string): Refused<'unicorn/prefer-number-coercion: use Number(value).'>;
declare function parseInt(string: string, radix: 10): Refused<'unicorn/prefer-number-coercion: use Math.trunc(Number(value)).'>;
interface NumberConstructor {
  parseFloat(string: string): Refused<'unicorn/prefer-number-coercion: use Number(value).'>;
  parseInt(string: string, radix: 10): Refused<'unicorn/prefer-number-coercion: use Math.trunc(Number(value)).'>;
}

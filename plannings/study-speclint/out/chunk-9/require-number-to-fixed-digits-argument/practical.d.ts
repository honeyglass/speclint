interface Number {
  toFixed<Self>(this: Self): 0 extends 1 & Self ? string : Refused<'unicorn/require-number-to-fixed-digits-argument: pass the digits, as in toFixed(0).'>;
  toFixed(fractionDigits?: number): string;
}

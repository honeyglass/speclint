declare function parseInt(
  string: string,
  radix: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36,
): Refused<'unicorn/prefer-number-properties: use Number.parseInt().'>;
declare function parseFloat(string: string): Refused<'unicorn/prefer-number-properties: use Number.parseFloat().'>;
declare function isNaN(number: number): Refused<'unicorn/prefer-number-properties: use Number.isNaN().'>;
declare function isFinite(number: number): Refused<'unicorn/prefer-number-properties: use Number.isFinite().'>;

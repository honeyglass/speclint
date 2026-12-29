// The plain signature stands last: a function passed as a value takes its type from it.
type IsTen<R extends number> = number extends R ? never : [R] extends [10] ? unknown : never;

declare function parseFloat(string: string): Refused<'unicorn/prefer-number-coercion: use Number(value).'>;
declare function parseFloat(string: string): number;
declare function parseInt<R extends number>(
  string: string,
  radix: R & IsTen<R>,
): Refused<'unicorn/prefer-number-coercion: use Math.trunc(Number(value)).'>;
declare function parseInt(string: string, radix?: number): number;

interface NumberConstructor {
  parseFloat(string: string): Refused<'unicorn/prefer-number-coercion: use Number(value).'>;
  parseFloat(string: string): number;
  parseInt<R extends number>(
    string: string,
    radix: R & IsTen<R>,
  ): Refused<'unicorn/prefer-number-coercion: use Math.trunc(Number(value)).'>;
  parseInt(string: string, radix?: number): number;
}

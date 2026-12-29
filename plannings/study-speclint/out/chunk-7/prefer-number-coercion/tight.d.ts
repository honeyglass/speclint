// `rest` stays empty in a direct call and takes the further arguments when map() passes the function.
declare function parseFloat<R extends unknown[]>(
  string: string,
  ...rest: R
): R extends [] ? Refused<'unicorn/prefer-number-coercion: use Number(value).'> : number;

interface NumberConstructor {
  parseFloat<R extends unknown[]>(
    this: NumberConstructor,
    string: string,
    ...rest: R
  ): R extends [] ? Refused<'unicorn/prefer-number-coercion: use Number(value).'> : number;
}

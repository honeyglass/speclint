// A guard: true for `any`, so that a value nobody typed is never refused.
type IsAny<T> = 0 extends 1 & T ? true : false;

// One argument form, decided in the RETURN type: the signature matches every call, and only
// the reported form gets the refusal. The rule `radix` reports parseInt without a radix.
declare function parseInt<R extends number | undefined = undefined>(
  string: string,
  radix?: R,
): IsAny<R> extends true ? number : undefined extends R ? Refused<'radix: pass the radix, as in parseInt(text, 10).'> : number;

// A literal argument: unicorn/no-unnecessary-array-flat-depth reports flat(1) only.
interface Array<T> {
  flat<A, D extends number>(
    this: A,
    depth: D,
  ): IsAny<D> extends true ? FlatArray<A, D>[] : number extends D ? FlatArray<A, D>[] : D extends 1
    ? Refused<'unicorn/no-unnecessary-array-flat-depth: flat() has the depth 1 already, drop the argument.'>
    : FlatArray<A, D>[];
}

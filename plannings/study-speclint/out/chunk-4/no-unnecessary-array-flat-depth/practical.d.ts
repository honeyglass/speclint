type IsAny<T> = 0 extends 1 & T ? true : false;
type One<D> = IsAny<D> extends true ? never : [D] extends [1] ? unknown : never;

interface Array<T> {
  flat<A, D>(this: A, depth: D & number & One<D>):
    IsAny<D> extends true ? any[] : Refused<'unicorn/no-unnecessary-array-flat-depth: call flat() without a depth; 1 is the default.'>;
  flat<A, D extends number = 1>(this: A, depth?: D): FlatArray<A, D>[];
}
interface ReadonlyArray<T> {
  flat<A, D>(this: A, depth: D & number & One<D>):
    IsAny<D> extends true ? any[] : Refused<'unicorn/no-unnecessary-array-flat-depth: call flat() without a depth; 1 is the default.'>;
  flat<A, D extends number = 1>(this: A, depth?: D): FlatArray<A, D>[];
}

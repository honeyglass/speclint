/// <reference lib="es2023.array" />
// IsAny does not intersect with T: under a literal constraint that is decided before T is
// known. The last signature of each method restates the library's.
type IsAny<T> = boolean extends (T extends never ? true : false) ? true : false;
type Is<T, Literal> = IsAny<T> extends true ? false : [T] extends [Literal] ? true : false;

interface Array<T> {
  splice<C extends 1>(start: number, deleteCount: C, item: T): Is<C, 1> extends true ? Refused<'unicorn/no-confusing-array-splice: assign array[index] = element, or use Array#with() for a copy.'> : T[];
  splice<S extends -1>(start: S, deleteCount: 0, item: T): Is<S, -1> extends true ? Refused<'unicorn/no-confusing-array-splice: compute the insertion index, such as Math.max(array.length - 1, 0).'> : T[];
  splice(start: number, deleteCount: number, ...items: T[]): T[];
  toSpliced<C extends 1>(start: number, deleteCount: C, item: T): Is<C, 1> extends true ? Refused<'unicorn/no-confusing-array-splice: assign array[index] = element, or use Array#with() for a copy.'> : T[];
  toSpliced<S extends -1>(start: S, deleteCount: 0, item: T): Is<S, -1> extends true ? Refused<'unicorn/no-confusing-array-splice: compute the insertion index, such as Math.max(array.length - 1, 0).'> : T[];
  toSpliced(start: number, deleteCount: number, ...items: T[]): T[];
}

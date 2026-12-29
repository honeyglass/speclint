type IsAny<T> = 0 extends 1 & T ? true : false;
type Is<T, L> = IsAny<T> extends true ? never : [T] extends [L] ? [L] extends [T] ? unknown : never : never;

interface Array<T> {
  splice<const S extends number, const D extends number>(start: S & Is<S, 0>, deleteCount: D & Is<D, 1>):
    IsAny<S> extends true ? T[] : Refused<'unicorn/no-unnecessary-splice: use array.shift().'>;
  splice<const S extends number, const D extends number>(start: S, deleteCount: D & Is<D, 0>):
    IsAny<D> extends true ? T[] : Refused<'unicorn/no-unnecessary-splice: remove the call, it changes nothing.'>;
  splice<const S extends number, const D extends number>(start: S & Is<S, 0>, deleteCount: D & Is<D, 0>, item: T, ...rest: T[]):
    IsAny<S> extends true ? T[] : Refused<'unicorn/no-unnecessary-splice: use array.unshift(item).'>;
  splice(start: number, deleteCount?: number): T[];
  splice(start: number, deleteCount: number, ...items: T[]): T[];
}

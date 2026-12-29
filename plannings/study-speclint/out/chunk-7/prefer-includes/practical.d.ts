type IsUnion<T, Whole = T> = T extends unknown ? [Whole] extends [T] ? false : true : never;
type IsOneValue<S> = [S] extends [never] ? false : true extends IsUnion<S> ? false : {} extends Record<S & (string | number), 1> ? false : true;

interface Array<T> {
  some<S extends T & (string | number)>(predicate: (value: T, index: number, array: T[]) => value is S): IsOneValue<S> extends false ? boolean
    : string extends T ? Refused<'unicorn/prefer-includes: use .includes(value).'>
    : number extends T ? Refused<'unicorn/prefer-includes: use .includes(value).'> : boolean;
}

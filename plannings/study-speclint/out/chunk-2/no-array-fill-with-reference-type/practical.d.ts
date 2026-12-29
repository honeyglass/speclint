// IsAny does not intersect with V, so the constraint cannot decide it before V is known.
type IsAny<T> = boolean extends (T extends never ? true : false) ? true : false;
type Same<A, B> = (<G>() => G extends A ? 1 : 2) extends <G>() => G extends B ? 1 : 2 ? true : false;
// Passes what sharing does no harm: a branded primitive, a function, a regular expression, a
// promise and a value whose properties are all readonly, as Object.freeze() gives.
type Harmful<V> = V extends string | number | boolean | bigint | symbol | Function | RegExp | PromiseLike<unknown> ? false
  : [keyof V] extends [never] ? true
  : Same<V, Readonly<V>> extends true ? false : true;
type IsShared<V> = IsAny<V> extends true ? false : Harmful<V>;

interface Array<T> {
  fill<V extends T & object>(value: V, start?: number, end?: number): IsShared<V> extends true ? Refused<'unicorn/no-array-fill-with-reference-type: create each value with Array.from({ length }, () => …).'> : this;
  fill(value: T, start?: number, end?: number): this;
}

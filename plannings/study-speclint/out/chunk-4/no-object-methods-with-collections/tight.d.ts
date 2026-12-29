type IsAny<T> = 0 extends 1 & T ? true : false;
type SameKeys<T, C> = [keyof T] extends [keyof C] ? [keyof C] extends [keyof T] ? true : false : false;
// The collection itself: a type with other or further members may hold data of its own.
type Collection<T> = IsAny<T> extends true ? never
  : true extends SameKeys<T, Map<unknown, unknown>> | SameKeys<T, ReadonlyMap<unknown, unknown>>
    | SameKeys<T, Set<unknown>> | SameKeys<T, ReadonlySet<unknown>> ? unknown : never;

interface ObjectConstructor {
  keys<G extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: G & Collection<G>):
    IsAny<G> extends true ? string[] : Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.keys()) instead of Object.keys().'>;
  keys(o: object): string[];
  values<G extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: G & Collection<G>):
    IsAny<G> extends true ? any[] : Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.values()) instead of Object.values().'>;
  entries<G extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: G & Collection<G>):
    IsAny<G> extends true ? [string, any][] : Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.entries()) instead of Object.entries().'>;
}

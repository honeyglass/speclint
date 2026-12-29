type NotAny<T> = 0 extends 1 & T ? never : unknown;
interface ObjectConstructor {
  keys<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.keys()) instead of Object.keys().'>;
  values<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.values()) instead of Object.values().'>;
  entries<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.entries()) instead of Object.entries().'>;
}

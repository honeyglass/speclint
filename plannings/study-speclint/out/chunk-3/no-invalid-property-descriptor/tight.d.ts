type IsAny<T> = 0 extends 1 & T ? true : false;
type Has<G, K> = K extends keyof G ? {} extends Pick<G, K> ? false : true : false;
// A getter takes no argument: `get(key)` belongs to a collection, not to a descriptor.
type Getter<G> = G extends { readonly get: () => unknown } ? true : false;
type OneAccessor<G> = Has<G, 'get'> extends true
  ? Has<G, 'set'> extends true ? false : Getter<G>
  : Has<G, 'set'>;
type HasData<G> = Has<G, 'value'> extends true ? true : Has<G, 'writable'>;
type Mixed<G> = IsAny<G> extends true ? never
  : OneAccessor<G> extends true ? HasData<G> extends true ? unknown : never : never;

interface ObjectConstructor {
  defineProperty<T, G extends object>(o: T, p: PropertyKey, attributes: G & Mixed<G> & ThisType<any>):
    IsAny<G> extends true ? T : Refused<'unicorn/no-invalid-property-descriptor: use get/set or value/writable, not both.'>;
}

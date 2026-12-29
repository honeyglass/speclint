type IsAny<T> = 0 extends 1 & T ? true : false;
type Has<G, K> = K extends keyof G ? {} extends Pick<G, K> ? false : true : false;
// `string extends keyof G` is true for `any`: IsAny alone did not keep it out.
type Mixed<G> = string extends keyof G ? never
  : true extends Has<G, 'get'> | Has<G, 'set'>
    ? true extends Has<G, 'value'> | Has<G, 'writable'> ? unknown : never
    : never;

interface ObjectConstructor {
  defineProperty<T, G extends object>(o: T, p: PropertyKey, attributes: G & Mixed<G> & ThisType<any>):
    IsAny<G> extends true ? T : Refused<'unicorn/no-invalid-property-descriptor: use get/set or value/writable, not both.'>;
}

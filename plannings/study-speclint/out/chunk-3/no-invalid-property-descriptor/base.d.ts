type MixedDescriptor = ({get: unknown} | {set: unknown}) & ({value: unknown} | {writable: unknown});
interface ObjectConstructor {
  defineProperty<T>(o: T, p: PropertyKey, attributes: MixedDescriptor & ThisType<any>): Refused<'unicorn/no-invalid-property-descriptor: use get/set or value/writable, not both.'>;
}

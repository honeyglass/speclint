interface ObjectConstructor {
  assign<T extends Error>(target: T, source: {name: unknown} | {stack: unknown} | {cause: unknown} | {errors: unknown}): Refused<'unicorn/no-error-property-assignment: pass the data to the error constructor, or use your own property.'>;
}

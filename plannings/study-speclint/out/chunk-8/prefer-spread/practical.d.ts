// Only an iterable that is no array. `this` leaves out a subclass and the method taken as a value.
interface ArrayConstructor {
  from<I extends Iterable<unknown>>(
    this: ArrayConstructor,
    iterable: I & ([I] extends [readonly unknown[]] ? never : unknown),
  ): Refused<'unicorn/prefer-spread: use [...iterable].'>;
}

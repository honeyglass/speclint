// Two type parameters without a default: `class X extends Array<T>` passes one type argument and
// so never sees these signatures.
interface ArrayConstructor {
  new <A, B>(arrayLength: A):
    Refused<'unicorn/no-new-array: write Array.from({ length }) or [item] instead of new Array(…) with one argument.'>;
}

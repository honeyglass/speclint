// The plain signature stands last: a function passed as a value takes its type from it.
interface NumberConstructor {
  isInteger(number: unknown): Refused<'unicorn/prefer-number-is-safe-integer: use Number.isSafeInteger().'>;
  isInteger(number: unknown): boolean;
}

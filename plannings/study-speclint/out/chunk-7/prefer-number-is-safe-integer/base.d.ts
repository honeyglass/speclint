interface NumberConstructor {
  isInteger(number: unknown): Refused<'unicorn/prefer-number-is-safe-integer: use Number.isSafeInteger().'>;
}

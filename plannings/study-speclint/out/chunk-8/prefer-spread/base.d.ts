interface ArrayConstructor {
  from<T>(iterable: Iterable<T>): Refused<'unicorn/prefer-spread: use [...iterable].'>;
}
interface Array<T> {
  concat(...items: any[]): Refused<'unicorn/prefer-spread: use [...array, ...other].'>;
  slice(start?: 0): Refused<'unicorn/prefer-spread: use [...array].'>;
  toSpliced(): Refused<'unicorn/prefer-spread: use [...array].'>;
}

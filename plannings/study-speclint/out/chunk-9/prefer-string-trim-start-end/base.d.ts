interface String {
  trimLeft(): Refused<'unicorn/prefer-string-trim-start-end: use String#trimStart().'>;
  trimRight(): Refused<'unicorn/prefer-string-trim-start-end: use String#trimEnd().'>;
}

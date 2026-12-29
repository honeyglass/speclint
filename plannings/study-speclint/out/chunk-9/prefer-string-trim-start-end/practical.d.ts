interface String {
  trimLeft<Self>(this: Self): 0 extends 1 & Self ? string : Refused<'unicorn/prefer-string-trim-start-end: use String#trimStart().'>;
  trimLeft(): string;
  trimRight<Self>(this: Self): 0 extends 1 & Self ? string : Refused<'unicorn/prefer-string-trim-start-end: use String#trimEnd().'>;
  trimRight(): string;
}

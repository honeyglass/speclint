interface ParentNode {
  querySelectorAll<S extends string>(selectors: S & (S extends `#${string}${' ' | '>' | '+' | '~' | ',' | '.' | '[' | ':'}${string}` ? never : `#${string}`)): Refused<'unicorn/no-incorrect-query-selector: use querySelector() for an ID selector.'>;
}

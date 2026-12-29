// A finite set of simple ID selectors: a template type such as #${string} passes.
type IdSelector<S extends string> = {} extends Record<S, 1> ? never
  : S extends `#${number}${string}` | `#${string}${' ' | '>' | '+' | '~' | ',' | '.' | '[' | ':' | '#'}${string}` ? never : unknown;

interface ParentNode {
  querySelectorAll<S extends `#${string}`>(selectors: S & IdSelector<S>): Refused<'unicorn/no-incorrect-query-selector: use querySelector() for an ID selector.'>;
}

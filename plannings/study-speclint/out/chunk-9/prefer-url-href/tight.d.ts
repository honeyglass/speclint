interface URL {
  toString<Self>(this: Self): 0 extends 1 & Self ? string : keyof Self extends keyof URL ? Refused<'unicorn/prefer-url-href: use url.href.'> : string;
  toString(): string;
}
interface StringConstructor {
  <Value extends URL>(value: Value): 0 extends 1 & Value ? string : keyof Value extends keyof URL ? Refused<'unicorn/prefer-url-href: use url.href.'> : string;
  (value?: any): string;
}

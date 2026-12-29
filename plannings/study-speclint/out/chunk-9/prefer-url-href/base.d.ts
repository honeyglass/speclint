interface URL {
  toString(): Refused<'unicorn/prefer-url-href: use url.href.'>;
}
interface StringConstructor {
  (value: URL): Refused<'unicorn/prefer-url-href: use url.href.'>;
}

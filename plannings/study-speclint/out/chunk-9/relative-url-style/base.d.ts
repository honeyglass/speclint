interface URLConstructor {
  new (url: `./${string}`, base: string | URL): Refused<'unicorn/relative-url-style: drop the ./ prefix.'>;
}

interface AmpersandParts extends Array<string> {
  readonly splitBy: '&';
}
interface String {
  split(separator: '&'): AmpersandParts;
  split(separator: '='): string[] & { readonly splitBy: '=' };
}
interface Array<T> {
  map(
    this: AmpersandParts,
    callback: (value: string) => string[] & { readonly splitBy: '=' },
  ): Refused<'unicorn/prefer-url-search-parameters: use new URLSearchParams(query).'> & { readonly length: number };
}

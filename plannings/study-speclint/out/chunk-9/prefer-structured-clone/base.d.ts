interface JSON {
  stringify(value: any): string & { readonly serialized: true };
  parse(text: string & { readonly serialized: true }): Refused<'unicorn/prefer-structured-clone: use structuredClone(value).'>;
}

type Trimmed = string & { readonly trimmedBoth: true };
type Space = ' ' | '\t' | '\n' | '\r';
interface String {
  trim(): Trimmed;
  startsWith<S extends string>(this: Trimmed, searchString: string extends S ? never : S extends `${string}${Space}` ? never : S): Refused<'unicorn/no-unnecessary-string-trim: use trimStart() before startsWith().'>;
  endsWith<S extends string>(this: Trimmed, searchString: string extends S ? never : S extends `${Space}${string}` ? never : S): Refused<'unicorn/no-unnecessary-string-trim: use trimEnd() before endsWith().'>;
}

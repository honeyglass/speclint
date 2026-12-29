declare const replacedWith: unique symbol;
type Replaced<R extends string> = string & { readonly [replacedWith]: R };
type OneCharacter<S extends string> = S extends `${string}${infer Rest}` ? (Rest extends '' ? S : never) : never;
interface String {
  replaceAll<C extends string, R extends string>(
    this: Replaced<R>,
    searchValue: OneCharacter<C>,
    replaceValue: R,
  ): Refused<'unicorn/prefer-single-replace: use one replaceAll() with a character class, such as /[ab]/g.'>;
  replaceAll<C extends string, R extends string>(searchValue: OneCharacter<C>, replaceValue: R): Replaced<R>;
}

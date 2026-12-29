type Plain = string & { readonly noDollar: true };
type Computed<R extends string> = string extends R ? R extends Plain ? never : R : never;
type ReplaceRefused = Refused<'unicorn/no-unsafe-string-replacement: pass a function, () => value.'>;
interface String {
  repeat<S extends string>(this: S, count: number): string extends S ? string : S extends `${string}$${string}` ? string : Plain;
  replace<R extends string>(searchValue: string | RegExp, replaceValue: Computed<R>): ReplaceRefused;
  replaceAll<R extends string>(searchValue: string | RegExp, replaceValue: Computed<R>): ReplaceRefused;
}

type TrimSelector<S extends string> = S extends ` ${infer R}` ? TrimSelector<R> : S extends `${infer R} ` ? TrimSelector<R> : S;
type HasCombinator<S extends string> = S extends `${string}:scope${string}`
  ? never
  : S extends `${string}${' ' | '>' | '+' | '~'}${string}` ? true : never;
type CombinatorParts<S extends string> = S extends `${infer Head},${infer Tail}`
  ? HasCombinator<TrimSelector<Head>> | CombinatorParts<Tail>
  : HasCombinator<TrimSelector<S>>;
type Unscoped<S extends string> = [CombinatorParts<S>] extends [never] ? never : unknown;
interface ParentNode {
  querySelector<S extends string>(this: Element, selectors: S & Unscoped<S>): Refused<'unicorn/prefer-scoped-selector: start the selector with :scope.'>;
  querySelectorAll<S extends string>(this: Element, selectors: S & Unscoped<S>): Refused<'unicorn/prefer-scoped-selector: start the selector with :scope.'>;
}

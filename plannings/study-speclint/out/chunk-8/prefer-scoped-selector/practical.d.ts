type IsAny<T> = 0 extends 1 & T ? true : false;
type Space = ' ' | '\n' | '\t';
type Trim<S extends string> = S extends `${Space}${infer R}` ? Trim<R> : S extends `${infer R}${Space}` ? Trim<R> : S;
type After<S extends string, Quote extends string> = S extends `${string}${Quote}${infer R}` ? R : '';

// The selector without strings and without the content of () and [].
type Strip<S extends string, Depth extends 1[] = [], Out extends string = ''> =
  S extends `${infer C}${infer R}`
    ? C extends '"' | "'"
      ? Strip<After<R, C>, Depth, Out>
      : C extends '\\'
        ? R extends `${infer _}${infer Rest}` ? Strip<Rest, Depth, Depth extends [] ? `${Out}a` : Out> : Out
        : C extends '(' | '['
          ? Strip<R, [...Depth, 1], Depth extends [] ? `${Out}*` : Out>
          : C extends ')' | ']'
            ? Strip<R, Depth extends [1, ...infer D extends 1[]] ? D : [], Out>
            : Strip<R, Depth, Depth extends [] ? `${Out}${C}` : Out>
    : Out;

type IsCombined<S extends string> = S extends `${string}${' ' | '>' | '+' | '~'}${string}` ? true : false;
type HasCombined<S extends string> = S extends `${infer Head},${infer Tail}`
  ? IsCombined<Trim<Head>> extends true ? true : HasCombined<Tail>
  : IsCombined<Trim<S>>;

// `unknown` for an unscoped literal selector, else `never`, so that the library's signature answers.
type Unscoped<S extends string> = IsAny<S> extends true
  ? never
  : {} extends Record<S, 1>
    ? never
    : S extends `${string}:scope${string}`
      ? never
      : HasCombined<Strip<S>> extends true ? unknown : never;

interface ParentNode {
  querySelector<S extends string>(this: Element, selectors: S & Unscoped<S>): Refused<'unicorn/prefer-scoped-selector: start the selector with :scope.'>;
  querySelectorAll<S extends string>(this: Element, selectors: S & Unscoped<S>): Refused<'unicorn/prefer-scoped-selector: start the selector with :scope.'>;
}

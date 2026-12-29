type CssEscaped = string & { readonly cssEscaped: true };
type CssChecked<Selector extends string, Result> =
  Selector extends `${string}="${infer Value}"]${string}`
    ? {} extends Record<Value, 1>
      ? Value extends CssEscaped | `${string}${CssEscaped}`
        ? Result
        : Refused<'unicorn/require-css-escape: wrap the value in CSS.escape().'>
      : Result
    : Result;
declare namespace CSS {
  function escape(ident: string): CssEscaped;
}
interface ParentNode {
  querySelector<Selector extends string>(selectors: Selector): CssChecked<Selector, Element | null>;
  querySelectorAll<Selector extends string>(selectors: Selector): CssChecked<Selector, NodeListOf<Element>>;
}

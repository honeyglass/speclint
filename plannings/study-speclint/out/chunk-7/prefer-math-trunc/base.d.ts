declare const numberText: unique symbol;
type NumberText = string & { readonly [numberText]?: true };
interface StringConstructor {
  (value: number): NumberText;
}
declare function parseInt<Text extends string>(string: Text, radix: 10): typeof numberText extends keyof Text
  ? Refused<'unicorn/prefer-math-trunc: use Math.trunc(value).'> : number;
interface NumberConstructor {
  parseInt<Text extends string>(string: Text, radix: 10): typeof numberText extends keyof Text
    ? Refused<'unicorn/prefer-math-trunc: use Math.trunc(value).'> : number;
}

interface String {
  charCodeAt(index: number): Refused<'unicorn/prefer-code-point: use String#codePointAt() instead of String#charCodeAt().'> & {
    readonly toString: Refused<'unicorn/prefer-code-point: use String#codePointAt() instead of String#charCodeAt().'>;
  };
}
interface StringConstructor {
  fromCharCode<This>(this: This, ...codes: number[]): unknown extends This ? string : This extends StringConstructor ? Refused<'unicorn/prefer-code-point: use String.fromCodePoint() instead of String.fromCharCode().'> : string;
}

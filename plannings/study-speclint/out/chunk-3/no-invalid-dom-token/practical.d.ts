// `G` has no constraint, so that a fake written for DOMTokenList stays assignable.
type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type BadToken<T> = IsAny<T> extends true ? never
  : IsUnion<T> extends true ? never
  : T extends '' | `${string}${' ' | '\t' | '\n' | '\f' | '\r'}${string}`
    ? T extends '' ? unknown : {} extends Record<T, 1> ? never : unknown
    : never;

interface DOMTokenList {
  toggle<G>(token: G & string & BadToken<G>, force?: boolean):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  toggle(token: string, force?: boolean): boolean;
  replace<G>(token: string, newToken: G & string & BadToken<G>):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace<G>(token: G & string & BadToken<G>, newToken: string):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace(token: string, newToken: string): boolean;
}

type BadToken = '' | `${string}${' ' | '\t' | '\n' | '\f' | '\r'}${string}`;
interface DOMTokenList {
  add(token: BadToken, ...tokens: string[]): Refused<'unicorn/no-invalid-dom-token: pass each token as its own non-empty argument.'>;
  remove(token: BadToken, ...tokens: string[]): Refused<'unicorn/no-invalid-dom-token: pass each token as its own non-empty argument.'>;
  toggle(token: BadToken, force?: boolean): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace(token: string, newToken: BadToken): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace(token: BadToken, newToken: string): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
}

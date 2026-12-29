type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type IsOneLiteral<T> = IsAny<T> extends true ? false : IsUnion<T> extends true ? false
  : T extends string ? {} extends Record<T, 1> ? false : true : false;
type Known<T> = IsAny<T> extends true ? never : unknown;
type NoBodyMethod<G> = 'method' extends keyof G
  ? G extends { readonly method: 'GET' | 'HEAD' | 'get' | 'head' } ? IsOneLiteral<G['method']> : false
  : true;
type BadInit<G> = IsAny<G> extends true ? never
  : [keyof G] extends ['body' | 'method']
    ? G extends { readonly body: string } ? IsOneLiteral<G['body']> extends true
      ? NoBodyMethod<G> extends true ? unknown : never : never : never
    : never;

declare function fetch<U extends string | URL, const G>(input: U & Known<U>, init: G & BadInit<G>):
  IsAny<G> extends true ? Promise<Response> : Refused<'unicorn/no-invalid-fetch-options: a GET or HEAD request takes no body; set method or drop body.'>;
declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;

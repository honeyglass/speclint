type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type Known<T> = IsAny<T> extends true ? never : unknown;
type NoBodyMethod<G> = 'method' extends keyof G
  ? G extends { readonly method: 'GET' | 'HEAD' | 'get' | 'head' }
    ? IsUnion<G['method']> extends true ? false : true : false
  : true;
type BadInit<G> = IsAny<G> extends true ? never
  : G extends { readonly body: BodyInit }
    ? IsAny<G['body']> extends true ? never : NoBodyMethod<G> extends true ? unknown : never
    : never;

declare function fetch<U extends string | URL, const G>(input: U & Known<U>, init: G & BadInit<G>):
  IsAny<G> extends true ? Promise<Response> : Refused<'unicorn/no-invalid-fetch-options: a GET or HEAD request takes no body; set method or drop body.'>;
declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;

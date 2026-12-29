type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type Known<T> = IsAny<T> extends true ? never : unknown;
interface Defaults {
  method: 'GET' | 'get'; credentials: 'same-origin'; cache: 'default'; mode: 'cors'; redirect: 'follow';
  referrer: 'about:client'; referrerPolicy: ''; integrity: ''; keepalive: false; body: null | undefined; signal: undefined;
}
// A required property whose one possible value is the default.
type IsDefault<G, K extends keyof G & keyof Defaults> = {} extends Pick<G, K> ? false
  : IsAny<G[K]> extends true ? false
  : [G[K]] extends [Defaults[K]] ? K extends 'method' | 'signal' | 'body' ? true : IsUnion<G[K]> extends true ? false : true
  : false;
type DefaultInit<G> = IsAny<G> extends true ? never
  : [keyof G] extends [never] ? G extends readonly unknown[] ? never : unknown
  : true extends { [K in keyof G & keyof Defaults]: IsDefault<G, K> }[keyof G & keyof Defaults] ? unknown : never;

declare function fetch<U extends string | URL, const G extends object>(input: U & Known<U>, init: G & DefaultInit<G>):
  IsAny<G> extends true ? Promise<Response> : Refused<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;
declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;

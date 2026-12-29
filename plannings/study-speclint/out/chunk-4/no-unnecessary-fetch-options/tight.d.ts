type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type Known<T> = IsAny<T> extends true ? never : unknown;
// The one property of the object, and a required one.
type Only<G, K> = [keyof G] extends [K] ? [K] extends [keyof G] ? {} extends G ? false : true : false : false;
type Exactly<V, L> = IsAny<V> extends true ? false : IsUnion<V> extends true ? false
  : [V] extends [L] ? true : false;
type DefaultInit<G> = IsAny<G> extends true ? never
  : Only<G, 'method'> extends true ? Exactly<G[keyof G], 'GET' | 'get'> extends true ? unknown : never
  : Only<G, 'credentials'> extends true ? Exactly<G[keyof G], 'same-origin'> extends true ? unknown : never
  : Only<G, 'signal'> extends true ? Exactly<G[keyof G], undefined> extends true ? unknown : never
  : never;

declare function fetch<U extends string | URL, const G>(input: U & Known<U>, init: G & DefaultInit<G>):
  IsAny<G> extends true ? Promise<Response> : Refused<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;
declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;

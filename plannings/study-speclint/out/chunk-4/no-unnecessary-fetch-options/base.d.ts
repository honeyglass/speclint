interface RefusedFetch<Message extends string = 'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'> {
  then(this: Refused<Message>, onfulfilled: (value: never) => void): void;
  readonly refusal: Refused<Message>;
}
declare function fetch(input: string | URL, init: Record<string, never>): RefusedFetch<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;
declare function fetch(input: string | URL, init: RequestInit & { method: 'GET' }): RefusedFetch<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;
declare function fetch(input: string | URL, init: RequestInit & { credentials: 'same-origin' }): RefusedFetch<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;
declare function fetch(input: string | URL, init: RequestInit & { signal: undefined }): RefusedFetch<'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'>;

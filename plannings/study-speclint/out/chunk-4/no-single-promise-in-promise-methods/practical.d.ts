interface RefusedSingle<Message extends string = 'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'> {
  then(this: Refused<Message>, onfulfilled: (value: never) => void): void;
  readonly refusal: Refused<Message>;
}
type IsAny<T> = 0 extends 1 & T ? true : false;
// A tuple of exactly one element; `any`, a plain array and a generic list are let through.
type One<G> = IsAny<G> extends true ? never : G extends readonly [unknown] ? unknown : never;

interface PromiseConstructor {
  all<G extends readonly unknown[] | []>(values: G & One<G>):
    IsAny<G> extends true ? Promise<any> : RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
  any<G extends readonly unknown[] | []>(values: G & One<G>):
    IsAny<G> extends true ? Promise<any> : RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
  race<G extends readonly unknown[] | []>(values: G & One<G>):
    IsAny<G> extends true ? Promise<any> : RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
}

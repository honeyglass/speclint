interface RefusedSingle<Message extends string = 'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'> {
  then(this: Refused<Message>, onfulfilled: (value: never) => void): void;
  readonly refusal: Refused<Message>;
}
interface PromiseConstructor {
  all<T>(values: readonly [T]): RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
  any<T>(values: readonly [T]): RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
  race<T>(values: readonly [T]): RefusedSingle<'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'>;
}

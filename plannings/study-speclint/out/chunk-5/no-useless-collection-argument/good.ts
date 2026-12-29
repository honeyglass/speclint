declare const foo: string[] | undefined;
const a: Set<unknown> = new Set();
const b: Set<string> = new Set(foo);
export {};

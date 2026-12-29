declare const foo: { bar: number; baz: number };
const words: Set<string> = new Set(['foo', 'bar']);
const two = 2;
const numbers: Set<number> = new Set([two, 3]);
const members: Set<number> = new Set([foo.bar, foo.baz]);
export {};

export {};
declare const foo: { a: number };
declare const _: { cloneDeep<T>(value: T): T };
// #1
const a: any = JSON.parse(JSON.stringify(foo));
// #2
const b: { a: number } = _.cloneDeep(foo);

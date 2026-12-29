export {};
declare const foo: { a: number };
declare const _: { cloneDeep<T>(value: T): T };
{
// #1
const clone = JSON.parse(JSON.stringify(foo));
}
{
// #2
const clone = _.cloneDeep(foo);
}

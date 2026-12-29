declare const array: number[][][];
declare const depth: number;
{
const foo: unknown[] = array.flat();
}
{
const foo: unknown[] = array.flat(Number.POSITIVE_INFINITY);
}
{
const foo: unknown[] = array.flat(Infinity);
}
{
const foo: unknown[] = array.flat(depth);
}
{
const foo: unknown[] = array.flat(/* The depth is always 2 */ 2);
}
export {};

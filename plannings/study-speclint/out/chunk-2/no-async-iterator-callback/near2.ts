/// <reference lib="esnext.iterator" />
declare function check(value: number): any;
declare function isOne(value: number): value is 1;
declare const numbers: IteratorObject<number, undefined, unknown>;
const narrowed: IteratorObject<1, undefined, unknown> = numbers.filter(isOne);
const one: 1 | undefined = numbers.find(isOne);
const run = <R>(test: (value: number) => R): boolean => numbers.some(test);
const passed: (predicate: (value: number, index: number) => unknown) => boolean = numbers.every;
let result: ReturnType<typeof numbers.some> = true;
const mixed: boolean = numbers.some(value => value > 0 ? true : check(value));
const optional: number | undefined = numbers.find?.(value => check(value));
export {};

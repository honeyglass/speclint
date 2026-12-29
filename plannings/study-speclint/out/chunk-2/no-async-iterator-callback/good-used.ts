/// <reference lib="esnext.iterator" />
type Value = { isAllowed: boolean };
declare const values: Value[];
declare function transform(value: Value): Promise<Value>;
declare function getAmount(value: Value): Promise<number>;
const allowed: IteratorObject<Value, undefined, unknown> = Iterator.from(values).filter(value => value.isAllowed);
const results: Promise<Value[]> = Promise.all(Iterator.from(values).map(async value => transform(value)));
const total: Promise<number> = Iterator.from(values).reduce(async (sum, value) => (await sum) + (await getAmount(value)), Promise.resolve(0));
export {};

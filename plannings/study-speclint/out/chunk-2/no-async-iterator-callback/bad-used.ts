/// <reference lib="esnext.iterator" />
type Value = { isAllowed: boolean };
declare const values: Value[];
declare function isAllowed(value: Value): Promise<boolean>;
declare function getChildren(value: Value): Value[];
const a: IteratorObject<Value> = Iterator.from(values).filter(async value => isAllowed(value));

const b: boolean = Iterator.from(values).some(async value => isAllowed(value));

const c: boolean = Iterator.from(values).every(async value => isAllowed(value));

const d: Value | undefined = Iterator.from(values).find(async value => isAllowed(value));

const e: IteratorObject<Value> = Iterator.from(values).flatMap(async value => getChildren(value));
export {};

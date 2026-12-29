declare let foo: number;
const a: number = Math.trunc(foo);
const b: number = (foo = Math.trunc(foo));
const c: number = foo | 3;
const d: number = ~foo;
const e: number = foo >> 3;
const f: number = foo << 3;
const g: number = foo ^ 3;
export {};

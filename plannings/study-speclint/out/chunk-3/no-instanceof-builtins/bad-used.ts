declare const foo: unknown;
const a: boolean = foo instanceof String;
const b: boolean = foo instanceof Number;
const c: boolean = foo instanceof Boolean;
const d: boolean = foo instanceof BigInt;
const e: boolean = foo instanceof Symbol;
const f: boolean = foo instanceof Array;
const g: boolean = foo instanceof Function;
export {};

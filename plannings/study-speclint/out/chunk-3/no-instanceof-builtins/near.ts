declare const value: unknown;
declare const ListType: ArrayConstructor;
class Stack extends Array<number> {}
class Name extends String {}
const a: boolean = value instanceof Stack;
const b: boolean = value instanceof Name;
const c: boolean = value instanceof Object;
const d: boolean = String[Symbol.hasInstance](value);
const e: boolean = Array[Symbol.hasInstance](value);
const f: boolean = value instanceof ListType;
const g: boolean = value instanceof Uint8Array;
export {};

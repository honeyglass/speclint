declare const value: unknown;
declare const Text: StringConstructor;
const a: boolean = value instanceof Text;
const b: boolean = Number[Symbol.hasInstance](value);
const c: (candidate: any) => boolean = Function[Symbol.hasInstance].bind(Function);
declare const anything: unknown;
class Ring extends Array<number> {}
const d: number = anything instanceof Ring ? anything.length : 0;
export {};

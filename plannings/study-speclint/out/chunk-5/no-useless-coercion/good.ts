declare const value: number;
declare const left: number, right: number;
const array = [10, 20];
const someNumber = 42;
const someString = 'hello';
declare const unknownValue: unknown;
{ const a: boolean = true; const b: string = 'hello'; const c: number = 42; const d: bigint = 1n; }
{ const a: string = String(value); const b: boolean = left === right; const c: number = array.length; }
{ const a: boolean = Boolean(1); const b: string = String(123); const c: number = Number('5'); const d: bigint = BigInt(5); }
{ const isEqual: boolean = left === right; }
{ const a: number = someNumber; const b: string = someString; const c: string = someString; }
{ const s: string = String(unknownValue); const n: string = value.toString(); }
export {};

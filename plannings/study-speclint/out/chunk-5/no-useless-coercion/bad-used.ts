declare const value: number;
declare const left: number, right: number;
const array = [10, 20];
const someNumber = 42;
const someString = 'hello';
{ const a: boolean = Boolean(true); }
{ const b: string = String('hello'); }
{ const c: number = Number(42); }
{ const d: bigint = BigInt(1n); }
{ const a: string = String(String(value)); }
{ const b: boolean = Boolean(left === right); }
{ const c: number = Number(array.length); }
{ const isEqual: boolean = !!(left === right); }
{ const a: number = +someNumber; }
{ const b: string = someString + ''; }
{ const c: string = someString.toString(); }
export {};

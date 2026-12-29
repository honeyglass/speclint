declare const value: number;
declare const left: number, right: number;
const array = [10, 20];
const someNumber = 42;
const someString = 'hello';
{ const a = Boolean(true); }
{ const b = String('hello'); }
{ const c = Number(42); }
{ const d = BigInt(1n); }
{ const a = String(String(value)); }
{ const b = Boolean(left === right); }
{ const c = Number(array.length); }
{ const isEqual = !!(left === right); }
{ const a = +someNumber; }
{ const b = someString + ''; }
{ const c = someString.toString(); }
export {};

/// <reference lib="es2020.bigint" />
declare function getSomeNumber(): number;
export {};
{ const bigint = 1n; }
{ const large = 9007199254740991n; }
{ const hex = 0xFFn; }
{ const computed = BigInt(getSomeNumber()); }
{ const astronomicalNumber = 999999999999999999999999n; }

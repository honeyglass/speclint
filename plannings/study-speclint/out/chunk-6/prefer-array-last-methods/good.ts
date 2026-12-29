/// <reference lib="es2023.array" />
declare const array: string[];
declare function isUnicorn(x: string): boolean;
declare function reducer(total: number, x: string): number;
declare const initialValue: number;
export {};
{ const result = array.findLast(isUnicorn); }
{ const result = array.reduceRight(reducer, initialValue); }

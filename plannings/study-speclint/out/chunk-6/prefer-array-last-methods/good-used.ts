/// <reference lib="es2023.array" />
declare const array: string[];
declare function isUnicorn(x: string): boolean;
declare function reducer(total: number, x: string): number;
declare const initialValue: number;
export {};
const a: string | undefined = array.findLast(isUnicorn);
const b: number = array.reduceRight(reducer, initialValue);

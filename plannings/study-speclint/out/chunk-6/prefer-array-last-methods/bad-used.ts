/// <reference lib="es2023.array" />
declare const array: string[];
declare function isUnicorn(x: string): boolean;
declare function reducer(total: number, x: string): number;
declare const initialValue: number;
export {};
{ const result: string | undefined = array.reverse().find(isUnicorn); }
{ const result: number = array.toReversed().reduce(reducer, initialValue); }

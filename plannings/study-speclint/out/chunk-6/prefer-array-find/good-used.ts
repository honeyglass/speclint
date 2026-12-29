/// <reference lib="es2023.array" />
declare const array: string[];
declare function isUnicorn(x: string): boolean;
export {};
const a: string | undefined = array.find(x => isUnicorn(x));
const b: string | undefined = array.findLast(x => isUnicorn(x));

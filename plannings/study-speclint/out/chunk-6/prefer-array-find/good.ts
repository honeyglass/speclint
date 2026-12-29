/// <reference lib="es2023.array" />
declare const array: string[];
declare function isUnicorn(x: string): boolean;
export {};
{ const item = array.find(x => isUnicorn(x)); }
{ const item = array.findLast(x => isUnicorn(x)); }

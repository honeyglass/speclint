/// <reference lib="es2023.array" />
declare const array: string[];
declare const element: string;
const ONE = 1;
const LAST = -1;
const replaced: string[] = array.splice(0, ONE, element);
const copied: string[] = array.toSpliced(0, ONE, element);
const inserted: string[] = array.splice(LAST, 0, element);
export {};

/// <reference lib="es2023.array" />
declare const array: string[];
declare const value: string;
const replaced: string[] = array.length === 0 ? array : array.with(array.length - 1, value);
const appended: string[] = [...array, value];
export {};

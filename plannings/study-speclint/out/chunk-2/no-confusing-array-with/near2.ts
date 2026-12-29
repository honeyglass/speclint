/// <reference lib="es2023.array" />
declare const array: string[];
declare const value: string;
const LAST = -1;
const changed: string[] = array.with(LAST, value);
const again: string[] = array.with?.(LAST, value);
const put = (index: -1): string[] => array.with(index, value);
export {};

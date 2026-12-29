/// <reference lib="es2023.array" />
declare const array: string[];
declare const other: string[];
declare function take(value: string[]): void;
const newest = array.toReversed();
const a: string | undefined = newest.find(item => item === 'a');
const b: number = newest.indexOf('a');
take(array.toReversed());
let list = array.toReversed(); list = other;
const c: string | undefined = array.toReversed().slice(1).find(Boolean);
const d: string | undefined = array.reverse().at(0);
export {};

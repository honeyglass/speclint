/// <reference lib="es2023.array" />
declare const array: string[];
declare const value: string;
declare const position: any;
declare const step: -1 | 1;
declare const back: -1;
const atAny: string[] = array.with(position, value);
const atStep: string[] = array.with(step, value);
const atBack: string[] = array.with(back, value);
const atZero: string[] = array.with(0, value);
const atEnd: string[] = array.with(array.length - 1, value);
let result: ReturnType<typeof array.with> = array;
export {};

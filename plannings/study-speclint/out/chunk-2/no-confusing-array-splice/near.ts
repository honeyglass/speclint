/// <reference lib="es2023.array" />
declare const array: string[];
declare const index: number;
declare const element: string;
declare const position: any;
declare const one: 1;
const two: string[] = array.splice(index, 2, element);
const atAny: string[] = array.splice(position, 0, element);
const copyAtAny: string[] = array.toSpliced(position, 0, element);
const countAny: string[] = array.splice(index, position, element);
const typedOne: string[] = array.toSpliced(index, one, element);
const removeOne: string[] = array.splice(index, 1);
const more: string[] = array.splice(index, 1, element, element);
export {};

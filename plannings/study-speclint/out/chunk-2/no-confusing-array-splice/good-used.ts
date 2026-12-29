/// <reference lib="es2023.array" />
declare const array: string[];
declare const index: number;
declare const element: string;
array[index] = element;
const replaced: string[] = array.with(index, element);
const insertionIndex: number = Math.max(array.length - 1, 0);
const removed: string[] = array.splice(insertionIndex, 0, element);
const inserted: string[] = array.toSpliced(insertionIndex, 0, element);
export {};

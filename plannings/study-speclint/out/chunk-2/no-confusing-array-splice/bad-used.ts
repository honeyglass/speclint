/// <reference lib="es2023.array" />
declare const array: string[];
declare const index: number;
declare const element: string;
const first: string[] = array.splice(index, 1, element);
const second: string[] = array.toSpliced(index, 1, element);
const third: string[] = array.splice(-1, 0, element);
const fourth: string[] = array.toSpliced(-1, 0, element);
export {};

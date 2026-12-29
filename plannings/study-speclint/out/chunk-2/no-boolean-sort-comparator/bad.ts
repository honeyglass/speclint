/// <reference lib="es2023.array" />
declare const array: (number & { score: number })[];
declare const strings: string[];
array.sort((a, b) => a > b);
array.sort((a, b) => a.score >= b.score);
strings.toSorted((a, b) => a === b);
export {};

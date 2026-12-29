/// <reference lib="es2023.array" />
declare const numbers: number[];
declare const scored: { score: number }[];
declare const strings: string[];
numbers.sort((a, b) => a - b);
scored.sort((a, b) => a.score - b.score);
strings.toSorted((a, b) => a.localeCompare(b));
strings.sort((a, b) => a.localeCompare(b));
export {};

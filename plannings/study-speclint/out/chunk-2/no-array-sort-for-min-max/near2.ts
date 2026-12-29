/// <reference lib="es2023.array" />
declare const prices: number[];
const ranking = prices.toSorted((a, b) => b - a);
const best: number | undefined = ranking[0];
const top: number | undefined = ranking.at(0);
export {};

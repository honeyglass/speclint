declare const length: number;
declare const count: number;
export {};
const a: number[] = Array.from({length}, (_, index) => index);
const b: number[] = Array.from({length: count + 1}, (_, index) => index);

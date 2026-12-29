declare const array: number[];
export {};
const match = array.find(item => item > 1);
const shown: string = String(match);
const exists: boolean = Boolean(match);

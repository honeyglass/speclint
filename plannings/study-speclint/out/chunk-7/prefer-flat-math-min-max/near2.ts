declare const a: number, b: number;
export {};
const low = Math.min(a, b);
const floor: number = Math.min(low, 0);
const high: number = Math.max(Math.min(a, b), low);

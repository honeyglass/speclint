declare const index: number, id: number, value: number, largeNumber: number;
const a: boolean = !Number.isSafeInteger(index);
const b: boolean = Number.isSafeInteger(largeNumber);
const c: boolean = !Number.isSafeInteger(id);
const d: boolean = Number.isSafeInteger(value);
export {};

declare const array: unknown[];
const first: any[] = new Array(3).fill({});
const value = new Map();
const second: unknown[] = array.fill(value);
export {};

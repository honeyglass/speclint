declare const array: string[];
declare const item: string;
const a: string | undefined = array.shift();
const b: number = array.unshift(item);
const c: string | undefined = array.pop();
const d: number = array.push(item);
const e: number = array.length = 0;
export {};

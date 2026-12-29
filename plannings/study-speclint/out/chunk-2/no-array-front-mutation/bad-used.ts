declare const array: string[];
declare const item: string;
const first: string | undefined = array.shift();
const length: number = array.unshift(item);
export {};

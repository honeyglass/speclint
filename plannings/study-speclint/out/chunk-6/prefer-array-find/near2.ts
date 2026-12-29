declare const array: string[];
const matches = array.filter(Boolean); const size: number = matches.length;
const a: string | undefined = matches[0];
const b: string | undefined = matches.shift();
const c: string | undefined = matches.pop();
export {};

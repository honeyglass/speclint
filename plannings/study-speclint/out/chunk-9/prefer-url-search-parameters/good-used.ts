export {};
declare const query: string;
// #1
const a: { [k: string]: string } = Object.fromEntries(new URLSearchParams(query));
// #2
const b: Map<string, string> = new Map(new URLSearchParams(query));
// #3
const c: URLSearchParams = new URLSearchParams(query);

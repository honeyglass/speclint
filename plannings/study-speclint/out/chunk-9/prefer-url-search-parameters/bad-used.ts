export {};
declare const query: string;
// #1
const a: { [k: string]: string } = Object.fromEntries(query.split('&').map(part => part.split('=')));
// #2
const b: Map<any, any> = new Map(query.split('&').map(part => part.split('=')));
// #3
const c: URLSearchParams = new URLSearchParams(query.split('&').map(part => part.split('=')));

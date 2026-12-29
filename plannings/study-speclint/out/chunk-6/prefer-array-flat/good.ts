declare const array: any[];
export {};
{ const foo = array.reduce((a, b) => [...a, ...b], []); }
{ const foo = array.flat(); }

declare const pairs: [string, number][];
const a: object = pairs.reduce((all, [key]) => all, {});
const b: number = pairs.reduce((total, [, value]) => total + value, 0);
const c: object = Object.fromEntries(pairs);
export {};

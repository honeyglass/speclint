declare const array: any[];
export {};
const a: any = array.reduce((a, b) => [...a, ...b], []);
const b: any[] = array.flat();

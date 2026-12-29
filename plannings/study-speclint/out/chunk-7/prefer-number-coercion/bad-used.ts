declare const value: string;
const a: number = parseFloat(value);
const b: number = Number.parseFloat(value);
const c: number = parseInt(value, 10);
const d: number = Number.parseInt(value, 10);
export { a, b, c, d };

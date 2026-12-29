declare const value: string, values: string[];
const a: number = parseInt(value);
const b: number = parseInt(value, 10);
const radix = 10;
const c: number = parseInt(value, radix);
const d: number[] = values.map(Number.parseFloat);
const e: boolean = Number.isNaN(Number(value));
{ const { parseFloat } = Number; const f: number = parseFloat(value); }
const g: boolean[] = values.map(Number.isFinite);
export {};

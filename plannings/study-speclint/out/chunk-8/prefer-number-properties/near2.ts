declare const value: string;
const a: number = parseInt(value);
const b: boolean = Number.isFinite(Number(value));
{ const isNaN = (input: number): boolean => input !== input; const c: boolean = isNaN(1); }
const d: number = parseInt?.(value, 10);
const e: number = parseInt(value, 10 as const);
const f: number = Number.parseInt(value, 16);
export {};

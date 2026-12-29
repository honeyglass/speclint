declare const value: unknown, values: unknown[];
const isInteger = Number.isInteger;
const a: boolean = isInteger(value);
const b: boolean[] = values.map(Number.isInteger);
const c: unknown[] = values.filter(Number.isInteger);
const d: boolean = Number['isInteger'](value);
const e: (input: unknown) => boolean = Number.isInteger;
const f: boolean = Number.isSafeInteger(value);
export {};

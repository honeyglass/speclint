declare const rows: number[][];
declare const level: 1 | 2;
declare const single: 1;
const a: unknown[] = rows.flat(level);
const b: number[] = rows.flat(single);
const c: number[] = rows.flat();
export {};

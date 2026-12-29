export {};
// #1
const a: Date = new Date();
// #2
const b: Date = new Date(1_724_198_400_000);
// #3
const c: Date = new Date('2024-08-16');
// #4
const d: number = Date.parse('2024-08-16');
// #5
const e: Date = new Date(2000, 11, 25);
// #6
const f: number = Date.UTC(2000, 11, 25);

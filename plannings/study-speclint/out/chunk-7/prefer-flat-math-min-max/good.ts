declare const a: number, b: number, c: number, value: number, upper: number, lower: number;
{ const biggest: number = Math.max(a, b, c); }
{ const smallest: number = Math.min(a, b, c); }
const clamped: number = Math.max(Math.min(value, upper), lower);
export { clamped };

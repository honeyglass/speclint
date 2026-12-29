declare const a: number, b: number, c: number;
const biggest: number = Math.max(Math.max(a, b), c);
const smallest: number = Math.min(a, Math.min(b, c));
export { biggest, smallest };

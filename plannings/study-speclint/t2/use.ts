declare const text: string;
declare const anything: any;
declare const maybe: number | undefined;
declare const depth: number;
declare const rows: number[][];
declare const deep: number[][][];

// reported forms
const a: number = parseInt(text);
const b: number[] = rows.flat(1);

// allowed forms
const c: number = parseInt(text, 10);
const d: number = parseInt(text, anything);
const e: number = parseInt(text, depth);
const f: number[] = rows.flat();
const g: number[] = deep.flat(2);
const h: unknown[] = rows.flat(depth);
const i: unknown[] = rows.flat(anything);
const j: number[] = [text].map(value => parseInt(value, 10));
let k: ReturnType<typeof parseInt> = 1;
const l: number = parseInt?.(text, 10);

// a form the rule reports and the type cannot tell from an allowed one
const m: number = parseInt(text, maybe);
export { a, b, c, d, e, f, g, h, i, j, k, l, m };

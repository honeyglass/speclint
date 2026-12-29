declare const size: number;
const a: number[] = new Array<number>();
const b: string[] = new Array('x', 'y');
const c: number[] = Array.from({ length: size }, () => 0);
const d: string[] = Array.of('x');
const e: number[] = [];
const f: unknown[] = new Array();
class Stack<T> extends Array<T> { peek(): T | undefined { return this.at(-1); } }
const g: Stack<number> = new Stack<number>();
const h: number[] = Array(3).fill(0);
const i: boolean = Array.isArray(a);
export { a, b, c, d, e, f, g, h, i };

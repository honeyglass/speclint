declare const array: string[];
declare const anyNumber: any;
declare const start: 0 | 1;
declare const rest: string[];
class Rope extends Array<string> { override splice(start: number, deleteCount?: number): string[] { return super.splice(start, deleteCount ?? 0); } }
const a: string[] = array.splice(start, 1);
const b: string[] = array.splice(0, anyNumber);
const c: string[] = array.splice(0, 2);
const d: string[] = array.splice(1, 0, ...rest);
const e: string[] = array.splice(0, 1, 'x');
void (<N extends number>(at: N) => { const f: string[] = array.splice(at, 1); });
const g: (start: number, deleteCount: number, ...items: string[]) => string[] = array.splice.bind(array);
const h: string[] = array.splice.apply(array, [0, 1]);
declare const none: 0;
const i: string[] = array.splice(none, 1);
void ((at: 0) => { const j: string[] = array.splice(at, 0, 'x'); });
export {};

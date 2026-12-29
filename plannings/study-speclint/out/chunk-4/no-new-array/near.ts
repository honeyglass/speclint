declare const items: string[];
class Stack extends Array<number> {}
const a: any[] = new Array();
const b: number[] = new Array<number>();
const c: number[] = new Array(1, 2, 3);
const d: string[] = new Array(...items, 'last');
const e: string[] = new Array('first', ...items);
const f: number = new Stack(2).length;
const g: ArrayConstructor = Array;
const h: unknown[] = new g(1, 2);
export {};

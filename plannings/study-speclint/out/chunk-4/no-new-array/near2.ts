declare const Ctor: ArrayConstructor;
const a: number[] = new Ctor(3);
const b: number[] = Array.from({length: 3});
const c: number[] = new Array(1, 2);
declare const words: string[];
const d: string[] = new Array(...words, 'last');
const e: string[] = new Array('a', 'b');
export {};

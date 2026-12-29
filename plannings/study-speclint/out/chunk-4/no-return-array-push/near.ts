declare const items: string[];
declare const source: string[];
declare const flag: boolean;
class Stack extends Array<string> {}
const a: string = items.push('x').toString();
const b: number = items.push();
const c: number = items.push.apply(items, source);
const d: (value: string) => number = items.push.bind(items);
const e: number = Array.prototype.push.call(items, 'x');
const f: {push(value: string): number} = items;
flag && items.unshift('x');
const g: number = new Stack().length;
export {};

declare const set: Set<string>;
const items = Array.from(set);
const a: number[] = items.map(item => item.length);
const b: string[] = Array.from(set).map(String);
let list = Array.from(set); list = ['a'];
export {};

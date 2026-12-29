interface Item { id: string }
declare const set: Set<Item>;
declare const bar: Item[];
declare function toId(item: Item): string;
declare function take(value: Item[]): void;
const items = Array.from(set);
const a: string[] = items.map(item => item.id);
take(Array.from(set));
let list = Array.from(set); list = bar;
const b: string[] = Array.from(set).map(toId);
const c: string[] = Array.from(set).map(String);
const d: string[] = Array.from(set).filter(Boolean).map(item => item.id);
export {};

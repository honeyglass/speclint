interface Item { id: string }
declare const bar: Item[];
export {};
const a: string[] = Array.from(bar, element => element.id);
const b: string[] = Array.from(bar, (element, index) => `${index}:${element}`);
const c: string[] = Array.from(bar.entries(), ([index, element]) => `${index}:${element}`);
const d: boolean[] = Array.from(bar).map((element, index, array) => array.includes(element));

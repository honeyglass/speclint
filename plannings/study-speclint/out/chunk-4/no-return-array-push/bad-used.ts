declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string): number {
	return items.push(item);
}
const add2 = (item: string): number => items.push(item);
const length: number = items.unshift(item);
source.forEach((item): number => target.push(item));
export { add, add2, length };

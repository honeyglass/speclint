declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string) {
	return items.push(item);
}
const add2 = (item: string) => items.push(item);
const length = items.unshift(item);
source.forEach(item => target.push(item));
export { add, add2, length };

declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string) {
	items.push(item);
	return;
}
const add2 = (item: string) => {
	items.push(item);
};
items.unshift(item);
const length = items.length;
function getNextLength(item: string) {
	items.push(item);
	return items.length;
}
void items.push(item);
target.push(...source);
export { add, add2, length, getNextLength };

interface Item { id: string }
declare const bar: Item[];
export {};
{ const foo = Array.from(bar, element => element.id); }
{ const foo = Array.from(bar, (element, index) => `${index}:${element}`); }
{ const foo = Array.from(bar, element => element.id); }
{ const foo = Array.from(bar.entries(), ([index, element]) => `${index}:${element}`); }
{ const foo = Array.from(bar).map((element, index, array) => {
	return array.includes(element);
}); }
{
	const foo = [];
	for (const element of bar) {
		foo.push(element);
	}
}

interface Item { id: string }
declare const bar: Item[];
export {};
{ const foo = Array.from(bar).map(element => element.id); }
{ const foo = Array.from(bar).map((element, index) => `${index}:${element}`); }
{
	const foo = [];
	for (const element of bar) {
		foo.push(element.id);
	}
}
{
	const foo = [];
	for (const [index, element] of bar.entries()) {
		foo.push(`${index}:${element}`);
	}
}

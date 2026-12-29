declare const collection: { values(): Iterable<string> };
export {};
{
	const map = new Map();
	for (const entry of map) {}
}
{
	const array = [1, 2, 3];
	const values = [...array];
}
{
	const map = new Map();
	const copy = new Map(map);
}
{
	const array = [1, 2, 3];
	for (const entry of array.entries()) {}
}
for (const item of collection.values()) {}

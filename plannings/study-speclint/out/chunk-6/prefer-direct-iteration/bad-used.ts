export {};
{
	const map = new Map();
	for (const entry of map.entries()) { const used: [any, any] = entry; }
}
{
	const array = [1, 2, 3];
	const values: number[] = [...array.values()];
}
{
	const map = new Map();
	const copy: Map<any, any> = new Map(map.entries());
}

const map = new Map([
	['a', 1],
	['b', 2],
]);
const set = new Set(['a', 'b']);
const a: string[] = Object.keys(map);
const b: unknown[] = Object.values(map);
const c: [string, unknown][] = Object.entries(set);
export { a, b, c };

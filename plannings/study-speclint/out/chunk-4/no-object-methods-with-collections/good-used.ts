const map = new Map([['a', 1], ['b', 2]]);
const set = new Set(['a', 'b']);
const a: string[] = Array.from(map.keys());
const b: number[] = Array.from(map.values());
const c: [string, string][] = Array.from(set.entries());
export {};

declare const map: Map<string, number>;
export {};
const entries = map.entries();
const first: IteratorResult<[string, number]> = entries.next();
const rest: [string, number][] = [...entries];

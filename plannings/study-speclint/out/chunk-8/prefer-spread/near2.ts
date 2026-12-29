declare const set: Set<number>, first: readonly number[], pair: [number, number], mixed: Set<number> | ArrayLike<number>, sets: Set<number>[];
declare class Stack extends Array<number> {}
const a: number[] = Array.from([...first, ...pair]);
const b: number[] = Array.from(mixed);
const from = Array.from;
const c: number[] = from(set);
const d: unknown[][] = sets.map(Array.from);
const e: number[] = Stack.from(set);
const f: Uint8Array = Uint8Array.from(set);
const g: number[] = Array.from(set, value => value * 2);
export {};

/// <reference lib="es2023.array" />
declare const frozen: readonly number[];
declare const anything: any;
declare const by: (a: number, b: number) => number;
const Queue = class extends Array<number> { override sort(order?: (a: number, b: number) => number): this { return super.sort(order); } };
const Ledger = class extends Array<number> { override toSorted(order = by): number[] { return super.toSorted(order); } };
const spread: number[] = [3, 1].sort(...[by]);
const explicit: number[] = anything.sort(by);
const copy: number[] = frozen.toSorted(by);
const taken: (order?: (a: number, b: number) => number) => number[] = [3, 1].toSorted.bind([3, 1]);
const lists: number[][] = [[2, 1]].map(list => list.sort(by));
export {};

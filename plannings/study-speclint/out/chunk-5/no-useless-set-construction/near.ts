/// <reference lib="es2025.collection" />
declare const selected: Set<number>;
declare const other: Set<number>;
const copy = new Set(selected); copy.add(3);
const a: Set<number> = selected.union(copy);
const b: boolean = copy.isSubsetOf(other);
const merged = selected.union(other); merged.add(4);
const c: Set<number> = new Set(merged);
let current = new Set(other); current = new Set<number>();
const d: Set<number> = selected.difference(new Set([1]));
export {};

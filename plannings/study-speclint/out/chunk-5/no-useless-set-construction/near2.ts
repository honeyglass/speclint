/// <reference lib="es2025.collection" />
declare const selected: Set<number>;
declare const other: Set<number>;
const merged = selected.union(other); merged.add(4);
const a: Set<number> = new Set(merged);
const copy = new Set(selected); copy.add(3);
const b: Set<number> = selected.union(copy);
export {};

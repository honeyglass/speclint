/// <reference lib="es2025.collection" />
const selected = new Set([1, 2]);
const records = new Map([[2, 'value']]);
const other = new Set([2, 3]);
const a: Set<number> = selected.intersection(new Set(records.keys()));
const b: Set<number> = selected.union(new Set(other));
const c: Set<number> = selected.difference(new Set(other.values()));
const d: Set<number> = new Set(selected).union(other);
const e: boolean = new Set(selected.keys()).isSubsetOf(other);
const combined: Set<number> = new Set(selected.union(other));
export {};

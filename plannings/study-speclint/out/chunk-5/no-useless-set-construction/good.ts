/// <reference lib="es2025.collection" />
const selected = new Set([1, 2]);
const records = new Map([[2, 'value']]);
const other = new Set([2, 3]);
const a: Set<number> = selected.intersection(records);
const b: Set<number> = selected.union(other);
const c: Set<number> = selected.difference(other);
const d: Set<number> = selected.union(other);
const e: boolean = selected.isSubsetOf(other);
const combined: Set<number> = selected.union(other);
const copy: Set<number> = new Set(selected);
const values: Set<string> = selected.size ? new Set(records.values()) : new Set();
export {};

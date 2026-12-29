/// <reference lib="es2025.collection" />
const selected = new Set([1, 2]);
const records = new Map([[2, 'value']]);
const other = new Set([2, 3]);
selected.intersection(new Set(records.keys()));
selected.union(new Set(other));
selected.difference(new Set(other.values()));
new Set(selected).union(other);
new Set(selected.keys()).isSubsetOf(other);
{ const combined = new Set(selected.union(other)); }
export {};

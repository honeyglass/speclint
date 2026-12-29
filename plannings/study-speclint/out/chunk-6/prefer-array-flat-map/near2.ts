declare const rows: string[];
const groups = rows.map(row => [row]);
const a: string[] = groups.flat();
const kept = rows.filter(Boolean);
const b: string[] = kept.flatMap(row => [row, row]);
export {};

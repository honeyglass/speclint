declare const rows: string[];
const ordered: string[] = rows.sort?.();
const borrowed: string[] = Array.prototype.sort.call(rows);
const view: { sort(): string[] } = rows;
export {};

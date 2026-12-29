declare const rows: string[];
const flipped: string[] = rows.reverse?.();
const borrowed: string[] = Array.prototype.reverse.call(rows);
const view: { reverse(): string[] } = rows;
export {};

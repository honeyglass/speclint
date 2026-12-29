declare const collection: { values(): Iterable<string> };
export {};
{ const array = [1, 2, 3]; const values: number[] = [...array]; }
{ const map = new Map(); const copy: Map<any, any> = new Map(map); }

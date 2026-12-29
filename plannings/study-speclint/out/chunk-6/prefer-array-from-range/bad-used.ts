declare const length: number;
declare const count: number;
export {};
{ const indexes: number[] = [...Array(length).keys()]; }
{ const indexes: number[] = Array.from(Array(count + 1).keys()); }

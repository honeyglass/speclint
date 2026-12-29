declare const length: number;
declare const count: number;
export {};
{ const indexes = [...Array(length).keys()]; }
{ const indexes = Array.from(Array(count + 1).keys()); }

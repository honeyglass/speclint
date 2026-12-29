const nested = [1, [2, 3], [4, [5]]];
nested.flat(1);
const rows = [[1, 2], [3, 4]];
rows.flat(1);
declare const array: number[][] | undefined;
array?.flat(1);
export {};

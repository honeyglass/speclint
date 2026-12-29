const nested = [1, [2, 3], [4, [5]]];
const a: (number | (number | number[])[] | number[])[] | unknown[] = nested.flat(1);
const rows = [[1, 2], [3, 4]];
const b: number[] = rows.flat(1);
declare const array: number[][] | undefined;
const c: number[] | undefined = array?.flat(1);
export { a, b, c };

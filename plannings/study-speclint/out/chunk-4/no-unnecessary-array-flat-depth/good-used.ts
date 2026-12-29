const nested = [1, [2, 3], [4, [5]]];
const a: (number | number[])[] = nested.flat();
const rows = [[1, 2], [3, 4]];
const b: number[] = rows.flat();
const deeplyNested = [1, [2, [3, [4]]]];
const c: unknown[] = deeplyNested.flat(2);
declare const array: number[][] | undefined;
const d: number[] | undefined = array?.flat();
export {};

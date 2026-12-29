declare const array: number[];
declare function reducer(total: number, value: number): number;
const result: number = array.reduce(reducer);
export {};

declare const set: Set<number>;
declare function foo(element: number): number;
declare const array1: number[];
declare const array2: number[];
declare const array: number[];
[...set].map(element => foo(element));
{ const copied: number[] = [...array1, ...array2]; }
{ const copy: number[] = [...array]; }
{ const result: number[] = [...array]; }
{ const tail: number[] = array.slice(1); }
export {};

declare const lodash: { last<T>(array: T[]): T | undefined };
declare const array: string[];
declare const string: string;
declare const index: number;
declare const elements: NodeListOf<HTMLDivElement>;
export {};
{ const foo = array[array.length - 1]; }
{ const foo = array.slice(-1)[0]; }
{ const foo = array.slice(-1).pop(); }
{ const foo = array.slice(-1).shift(); }
{ const foo = lodash.last(array); }
{ const foo = array[array.length - 5]; }
{ const foo = string.charAt(string.length - 5); }
{ const foo = string.substring(index, index + 1); }
{ const lastElement = Array.from(elements).slice(-1)[0]; }

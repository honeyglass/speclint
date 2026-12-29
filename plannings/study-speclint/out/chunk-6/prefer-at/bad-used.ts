declare const lodash: { last<T>(array: T[]): T | undefined };
declare const array: string[];
declare const string: string;
declare const index: number;
declare const elements: NodeListOf<HTMLDivElement>;
export {};
{ const foo: string | undefined = array[array.length - 1]; }
{ const foo: string | undefined = array.slice(-1)[0]; }
{ const foo: string | undefined = array.slice(-1).pop(); }
{ const foo: string | undefined = array.slice(-1).shift(); }
{ const foo: string | undefined = lodash.last(array); }
{ const foo: string | undefined = array[array.length - 5]; }
{ const foo: string = string.charAt(string.length - 5); }
{ const foo: string = string.substring(index, index + 1); }
{ const lastElement: HTMLDivElement | undefined = Array.from(elements).slice(-1)[0]; }

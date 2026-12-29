interface Item { isRainbow: boolean }
declare const array: number[];
declare const unicorns: Item[];
declare const bar: string;
declare const baz: string;
declare function isUnicorn(element: number): boolean;
export {};
{ const hasUnicorn: boolean = array.some(element => isUnicorn(element)); }
{ const found: boolean = array.some(item => item > 2); const result: boolean = Boolean(found); }
{ const foo: string = unicorns.some(unicorn => unicorn.isRainbow) ? bar : baz; }

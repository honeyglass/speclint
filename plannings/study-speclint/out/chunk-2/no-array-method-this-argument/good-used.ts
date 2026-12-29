declare const bar: string[];
declare const baz: { unicorn(element: string): number };
declare function isUnicorn(element: string): boolean;
const found: string | undefined = bar.find(element => isUnicorn(element));
const direct: number[] = bar.map(element => { return baz.unicorn(element); });
const bound: number[] = bar.map(function (this: typeof baz, element: string) { return this.unicorn(element); }.bind(baz));
export {};

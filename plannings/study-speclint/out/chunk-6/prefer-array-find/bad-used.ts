declare const array: string[];
declare function isUnicorn(x: string): boolean;
export {};
{ const item: string | undefined = array.filter(x => isUnicorn(x))[0]; }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).shift(); }
{ const [item] = array.filter(x => isUnicorn(x)); const used: string | undefined = item; }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).at(-1); }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).pop(); }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).slice(-1)[0]; }

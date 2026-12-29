declare const array: string[];
declare function isUnicorn(x: string): boolean;
export {};
{ const item = array.filter(x => isUnicorn(x))[0]; }
{ const item = array.filter(x => isUnicorn(x)).shift(); }
{ const [item] = array.filter(x => isUnicorn(x)); }
{ const item = array.filter(x => isUnicorn(x)).at(-1); }
{ const item = array.filter(x => isUnicorn(x)).pop(); }
{ const item = array.filter(x => isUnicorn(x)).slice(-1)[0]; }

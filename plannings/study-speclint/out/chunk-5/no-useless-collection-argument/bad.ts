declare const foo: string[] | undefined;
{ const set = new Set([]); }
{ const set = new Set(""); }
{ const set = new Set(foo ?? []); }
{ const set = new Set(foo ?? ""); }
export {};

declare const foo: string[] | undefined;
const a: Set<unknown> = new Set([]);
const b: Set<string> = new Set("");
const c: Set<string> = new Set(foo ?? []);
const d: Set<string> = new Set(foo ?? "");
export {};

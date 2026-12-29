declare const value: string;
{ const result = value.trimStart().startsWith('-'); const u: boolean = result; }
{ const result = value.trimEnd().endsWith('-'); const u: boolean = result; }
{ const result = value.trim().startsWith('-', 1); const u: boolean = result; }
{ const result = value.trim().startsWith('foo '); const u: boolean = result; }
export {};

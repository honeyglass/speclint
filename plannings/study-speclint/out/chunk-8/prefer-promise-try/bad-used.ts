declare function fn(argument?: unknown): string;
declare const argument: string;
{ const result: Promise<unknown> = new Promise(resolve => resolve(fn())); }
{ const result: Promise<unknown> = new Promise(resolve => resolve(fn(argument))); }
{ const result: Promise<string> = Promise.resolve().then(fn); }
export {};

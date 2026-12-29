declare global { interface PromiseConstructor { try<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<Awaited<T>>; } }
declare function fn(argument?: unknown): string;
declare const argument: string;
declare function setup(): void;
const a: Promise<string> = Promise.try(() => fn());
const b: Promise<string> = Promise.try(() => fn(argument));
const c: Promise<string> = Promise.try(fn);
const d: Promise<unknown> = new Promise(resolve => { setup(); resolve(fn()); });
export {};

declare const promise: Promise<string>;
declare const anotherPromise: Promise<string>;
declare const promises: Promise<string>[];
declare const nonPromise: number;
export async function a() { const foo = await promise; }
export function b() { const promise = Promise.resolve(nonPromise); }
export async function c() { const foo = await Promise.all(promises); }
export async function d() { const foo = await Promise.any([promise, anotherPromise]); }
export async function e() { const [{value: foo, reason: error}] = await Promise.allSettled([promise]) as any; }

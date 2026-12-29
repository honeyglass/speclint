declare const promise: Promise<string>;
declare const nonPromise: number;
export async function a() { const foo = await Promise.all([promise]); }
export async function b() { const foo = await Promise.any([promise]); }
export async function c() { const foo = await Promise.race([promise]); }
export function d() { const promise = Promise.all([nonPromise]); }

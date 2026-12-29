declare const promise: Promise<string>;
declare const nonPromise: number;
export async function a() { const foo: [string] = await Promise.all([promise]); }
export async function b() { const foo: string = await Promise.any([promise]); }
export async function c() { const foo: string = await Promise.race([promise]); }
export function d() { const promise: Promise<[number]> = Promise.all([nonPromise]); }

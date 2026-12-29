declare const promise: Promise<string>;
declare const anything: any;
declare function load<T>(value: PromiseLike<T>): Promise<T>;
export {};
class Deferred extends Promise<string> {}
class Lazy extends Promise<string> { override then<A = string, B = never>(ok?: ((value: string) => A | PromiseLike<A>) | null, no?: ((reason: any) => B | PromiseLike<B>) | null): Promise<A | B> { return new Promise<string>(() => {}) as never; } }
const loaded: Promise<string> = load(promise);
const resolved: Promise<string> = Promise.resolve(promise);
const value: Awaited<typeof promise> = 'text';
const same: Promise<string> = anything;
const lazy: Promise<string> = new Lazy(resolve => resolve('text'));
const method: typeof promise.then = promise.then;
const settled: Promise<PromiseSettledResult<string>[]> = Promise.allSettled([promise]);

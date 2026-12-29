declare const promise: Promise<number>;
declare function handleError(error: unknown): void;
declare function onFulfilled(value: number): void;
const done: Promise<void> = promise.then(onFulfilled).catch(handleError);
const skipped: Promise<void> = promise.then(onFulfilled, null);
const voided: Promise<void> = promise.then(onFulfilled, void 0);
const Logged = class extends Promise<number> { override then<A = number, B = never>(f?: ((v: number) => A | PromiseLike<A>) | null, r?: ((e: any) => B | PromiseLike<B>) | null): Promise<A | B> { return super.then(f).catch(r) as Promise<A | B>; } };
const later: PromiseLike<number> = promise;
export {};

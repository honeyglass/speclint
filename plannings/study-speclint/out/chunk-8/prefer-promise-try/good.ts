declare global {
	interface PromiseConstructor {
		try<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<Awaited<T>>;
	}
}
declare function fn(argument?: unknown): string;
declare const argument: string;
declare function setup(): void;
Promise.try(() => fn());
Promise.try(() => fn(argument));
Promise.try(fn);
new Promise(resolve => {
	setup();
	resolve(fn());
});
export {};

declare const result: number;
declare const error: Error;
declare const promise: Promise<number>;
declare class FancyError extends Error { constructor(cause: unknown); }
const main: (foo: number) => Promise<number> = async (foo: number) => {
	if (foo > 4) { return Promise.reject(new Error('x')); }
	return Promise.resolve(result);
};
async function * generator() {
	yield Promise.resolve(result);
	yield Promise.reject(error);
}
const chain: Promise<number> = promise
	.then(x => {
		if (x % 2 == 0) { return Promise.resolve(x / 2); }
		return Promise.reject(new Error('odd number'));
	})
	.catch(error => Promise.reject(new FancyError(error)));
const last: Promise<number> = promise.finally(() => Promise.reject(new Error('oh no')));
export {};

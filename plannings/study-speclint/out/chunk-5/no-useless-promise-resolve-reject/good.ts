declare const result: number;
declare const error: Error;
declare const promise: Promise<number>;
declare class FancyError extends Error { constructor(cause: unknown); }
{ const main = async (foo: number) => { if (foo > 4) { throw new Error('x'); } return result; }; }
async function * generator() { yield result; throw error; }
const chain: Promise<number> = promise
	.then(x => { if (x % 2 == 0) { return x / 2; } throw new Error('odd number'); })
	.catch(error => { throw new FancyError(error); });
const last: Promise<number> = promise.finally(() => { throw new Error('oh no'); });
export {};

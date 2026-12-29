export {};
declare const url: string;
declare function log(value: unknown): void;
declare const promise: Promise<number>;
declare function handleError(error: unknown): void;
declare function onFulfilled(value: number): void;
// #1
fetch(url)
	.then(response => JSON.parse(response as any))
	.catch(error => {
		log(error);
	});
// #2
promise.then(undefined, handleError);
// #3
promise.then(onFulfilled, undefined);

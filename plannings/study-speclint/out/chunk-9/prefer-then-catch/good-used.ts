export {};
declare const url: string;
declare function log(value: unknown): void;
declare const promise: Promise<number>;
declare function handleError(error: unknown): void;
declare function onFulfilled(value: number): void;
// #1
const a: Promise<any> = fetch(url).then(response => JSON.parse(response as any)).catch(error => { log(error); });
// #2
const b: Promise<number | void> = promise.then(undefined, handleError);
// #3
const c: Promise<void> = promise.then(onFulfilled, undefined);

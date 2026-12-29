declare function fn(argument?: unknown): string;
declare const argument: string;
new Promise(resolve => resolve(fn()));
new Promise(resolve => resolve(fn(argument)));
Promise.resolve().then(fn);
export {};

declare function compute(): number;
const ready = Promise.resolve();
const a: Promise<number> = ready.then(compute);
const b: Promise<number> = Promise.resolve(1).then(compute);
const c: Promise<void> = Promise.resolve();
export {};

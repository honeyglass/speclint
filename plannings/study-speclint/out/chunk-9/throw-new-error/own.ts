declare const reason: string;
const a: Error = new Error(reason);
const b: TypeError = new TypeError('x');
function fail(): never { throw new Error(reason); }
const c: string = String(reason);
const d: boolean = Boolean(reason);
const makers: ErrorConstructor[] = [Error, TypeError];
const e: boolean = a instanceof Error;
const f: string = Error.name;
const g: Error = new (class extends Error {})('x');
const h: Date = new Date(0);
const i: string = Date();
export { a, b, c, d, e, f, g, h, i, makers, fail };

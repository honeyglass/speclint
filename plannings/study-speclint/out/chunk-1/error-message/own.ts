declare const reason: string;
declare const cause: unknown;
declare function log(error: Error): void;
const a: Error = new Error(reason);
const b: Error = new Error('failed', { cause });
const c: TypeError = new TypeError(`bad ${reason}`);
log(new RangeError(reason));
class HttpError extends Error { constructor(readonly status: number, message: string) { super(message); } }
const d: Error = new HttpError(404, 'missing');
const e: Error = new AggregateError([a, b], 'several');
function fail(message: string): never { throw new Error(message); }
const f: Error = Object.assign(new Error(reason), { code: 'E' });
const g: Error = new Error(reason || 'unknown');
const h: string = new Error(reason).message;
export { a, b, c, d, e, f, g, h, fail };

declare const error: unknown;
declare function take(value: ErrorConstructor): void;
class HttpError extends Error { status = 500; }
export {};
const isRange: boolean = error instanceof RangeError;
const isSyntax: boolean = error instanceof SyntaxError;
const isHttp: boolean = error instanceof HttpError;
const isType: boolean = error instanceof TypeError;
take(Error);
const kind: new (message?: string) => Error = Error;
const made: Error = new Error('failed');

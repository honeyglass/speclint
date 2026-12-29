/// <reference lib="esnext.disposable" />
declare const errors: Error[];
declare const error: Error;
declare const suppressed: Error;
const failure: Error = new Error('Unexpected property.');
const mismatch: TypeError = new TypeError('Array expected.');
const aggregate: AggregateError = new AggregateError(errors, 'Promises rejected.');
const wrapped: SuppressedError = new SuppressedError(error, suppressed, 'This is a suppressed error.');
export {};

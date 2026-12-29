/// <reference lib="esnext.disposable" />
declare const errors: Error[];
declare const error: Error;
declare const suppressed: Error;
const first: Error = new Error();
const second: Error = new Error('');
const third: TypeError = new TypeError();
const fourth: AggregateError = new AggregateError(errors);
const fifth: SuppressedError = new SuppressedError(error, suppressed);
export { first, second, third, fourth, fifth };

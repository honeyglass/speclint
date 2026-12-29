/// <reference lib="esnext.disposable" />
declare const errors: Error[];
declare const error: Error;
declare const suppressed: Error;
declare const condition: number;
export class CustomError extends Error {}
export function examples() {
  if (condition === 1) throw new Error('Unexpected property.');
  if (condition === 2) throw new TypeError('Array expected.');
  {
    const aggregate = new AggregateError(errors, 'Promises rejected.');
  }
  {
    const wrapped = new SuppressedError(error, suppressed, 'This is a suppressed error.');
  }
}

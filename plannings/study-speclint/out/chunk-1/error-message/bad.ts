/// <reference lib="esnext.disposable" />
declare const errors: Error[];
declare const error: Error;
declare const suppressed: Error;
declare const condition: number;
export function examples() {
  if (condition === 1) throw new Error();
  if (condition === 2) throw new Error('');
  if (condition === 3) throw new TypeError();
  {
    const aggregate = new AggregateError(errors);
  }
  {
    const wrapped = new SuppressedError(error, suppressed);
  }
}

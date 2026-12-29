declare const error: unknown;
const a: boolean = error instanceof Error;
const b: boolean = Object.prototype.toString.call(error) === '[object Error]';
const c: boolean = Object.prototype.toString.call(error) !== '[object Error]';
export { a, b, c };

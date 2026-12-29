declare const error: unknown;
error instanceof Error;
Object.prototype.toString.call(error) === '[object Error]';
Object.prototype.toString.call(error) !== '[object Error]';
export {};

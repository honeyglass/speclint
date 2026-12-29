declare const messages: string[];
const Failure = Error;
const aliased: Error = Failure('a');
const chained: Error = Error?.('b');
const made: Error[] = messages.map(Error);
const factory: (message?: string) => TypeError = TypeError;
const called: Error = Error.call(undefined, 'c');
const AppError = class extends Error {};
export {};

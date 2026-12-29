declare const message: string;
declare const reason: any;
declare const errors: Error[];
class CustomError extends Error {}
const plain: Error = new Error(message);
const loose: Error = new Error(reason);
const caused: Error = new Error(message, { cause: reason });
const custom: Error = new CustomError();
const make = (Kind: ErrorConstructor): Error => new Kind();
const grouped: AggregateError = new AggregateError(errors, reason);
const parts: [string] = [message];
const spread: Error = new Error(...parts);
export {};

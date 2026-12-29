class HttpError extends Error {}
const failure: Error = new HttpError();
const build = (Kind: TypeErrorConstructor): Error => new Kind();
const group = (Kind: AggregateErrorConstructor, errors: Error[]): Error => new Kind(errors);
const Factory = Error;
const made: Error = new Factory();
declare const anything: any;
const typed: TypeError = new TypeError(anything);
const ranged: RangeError = new RangeError(`bad ${anything}`);
const joined: AggregateError = new AggregateError([], anything);
class NotFound extends TypeError {}
const missing: InstanceType<typeof Error> = new NotFound('x');
declare const blank: '';
const empty: Error = new Error(blank);
export {};

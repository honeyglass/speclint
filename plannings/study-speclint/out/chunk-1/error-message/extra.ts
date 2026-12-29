// Not from the docs: code a project must still be able to write.
declare const text: string;
export class HttpError extends Error {
	constructor() {
		super();
	}
}
export class ParseError extends TypeError {}
export class ManyError extends AggregateError {}
export const dynamic: Error = new Error(text);
export const withCause: Error = new Error('x', { cause: text });

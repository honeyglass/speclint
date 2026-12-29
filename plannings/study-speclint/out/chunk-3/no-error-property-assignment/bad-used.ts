declare const name: string;
declare const code: string;
declare const stack: string;
declare const message: string;
declare const errors: unknown[];

const a: Error & {name: string} = Object.assign(new Error('message'), {name});
{
const error = new Error('message');
const b: string = error.stack = stack;
}
const c: AggregateError & {errors: unknown[]} = Object.assign(new AggregateError(errors, 'message'), {errors});
export {};

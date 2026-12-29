declare const name: string;
declare const code: string;
declare const stack: string;
declare const message: string;
declare const errors: unknown[];

Object.assign(new Error('message'), {name});
{
const error = new Error('message');
error.stack = stack;
}
Object.assign(new AggregateError(errors, 'message'), {errors});
export {};

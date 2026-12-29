declare const name: string;
declare const code: string;
declare const stack: string;
declare const message: string;
declare const errors: unknown[];
declare const error: Error;

const a: Error & {name: string} = Object.assign(error, {name});
const b: Error & {code: string} = Object.assign(new Error('message'), {code});
{
const error = new Error('message');
error.message = message;
}
export {a, b};

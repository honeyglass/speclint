/// <reference lib="esnext.typedarrays" />
export {};
declare const base64: string;
declare const base64url: string;
declare const input: string;
declare const buffer: Buffer;
declare const bytes: Uint8Array;
{
// #1
const bytes = Buffer.fromBase64(base64);
}
{
// #2
const bytes = atob(base64);
}
{
// #3
const bytes = Buffer.from(base64, 'base64');
}
{
// #4
const base64 = buffer.toString('base64');
}
{
// #5
const base64 = btoa(input);
// #6
const output = atob(base64);
}
{
// #7
const bytes = Buffer.from(base64url, 'base64url');
}
{
// #8
const base64url = bytes.toBase64().replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
{
// #9
const base64 = bytes.toBase64().replace(/=+$/, '');
}

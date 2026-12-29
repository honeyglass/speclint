/// <reference lib="esnext.typedarrays" />
export {};
declare const base64: string;
declare const base64url: string;
declare const input: string;
declare const buffer: Buffer;
declare const bytes: Uint8Array;
{
// #1
const bytes: Uint8Array = Uint8Array.fromBase64(base64);
}
{
// #2
const bytes: Uint8Array = Uint8Array.fromBase64(base64);
}
{
// #3
const base64: string = buffer.toBase64();
}
{
// #4
const base64 = new TextEncoder().encode(input).toBase64();
const output: string = new TextDecoder().decode(Uint8Array.fromBase64(base64));
}
{
// #5
const bytes: Uint8Array = Uint8Array.fromBase64(base64url, {alphabet: 'base64url'});
}
{
// #6
const base64url: string = bytes.toBase64({alphabet: 'base64url', omitPadding: true});
}
{
// #7
const base64: string = bytes.toBase64({omitPadding: true});
}

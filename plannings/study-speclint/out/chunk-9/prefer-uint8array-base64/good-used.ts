/// <reference lib="esnext.typedarrays" />
export {};
declare const base64: string;
declare const base64url: string;
declare const input: string;
declare const buffer: Buffer;
declare const bytes: Uint8Array;
// #1
const a: Uint8Array = Uint8Array.fromBase64(base64);
// #2
const b: Uint8Array = Uint8Array.fromBase64(base64);
// #3
const c: string = buffer.toBase64();
// #4
const d = new TextEncoder().encode(input).toBase64();
const e: string = new TextDecoder().decode(Uint8Array.fromBase64(d));
// #5
const f: Uint8Array = Uint8Array.fromBase64(base64url, {alphabet: 'base64url'});
// #6
const g: string = bytes.toBase64({alphabet: 'base64url', omitPadding: true});
// #7
const h: string = bytes.toBase64({omitPadding: true});

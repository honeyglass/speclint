/// <reference lib="esnext.typedarrays" />
export {};
declare const base64: string;
declare const base64url: string;
declare const input: string;
declare const buffer: Buffer;
declare const bytes: Uint8Array;
// #1
const a: Uint8Array = Buffer.fromBase64(base64);
// #2
const b: string = atob(base64);
// #3
const c: Buffer = Buffer.from(base64, 'base64');
// #4
const d: string = buffer.toString('base64');
// #5
const e: string = btoa(input);
// #6
const f: string = atob(base64);
// #7
const g: Buffer = Buffer.from(base64url, 'base64url');
// #8
const h: string = bytes.toBase64().replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
// #9
const i: string = bytes.toBase64().replace(/=+$/, '');

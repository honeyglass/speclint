/// <reference lib="esnext.typedarrays" />
export {};
declare const text: string;
declare const offset: number;
declare const length: number;
const bytes = new Uint8Array([0, 15, 255]);
const buffer = Buffer.alloc(16);
declare const arrayBuffer: ArrayBuffer;
// #1
const a: string = bytes.toHex();
// #2
const b: string = bytes.toHex();
// #3
const c: string = buffer.toHex();
// #4
const d: string = Buffer.from(arrayBuffer, offset, length).toHex();
// #5
const e: Uint8Array = Uint8Array.fromHex(text);
// #6
const f: Uint8Array = Uint8Array.fromHex(text);

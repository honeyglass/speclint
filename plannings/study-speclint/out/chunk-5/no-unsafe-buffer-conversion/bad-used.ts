declare const buffer: Buffer;
declare const bytes: Uint8Array;
const a: Uint8Array = new Uint8Array(buffer.buffer);
const b: Uint32Array = new Uint32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
const c: Buffer = Buffer.from(bytes.buffer);
const d: ArrayBuffer | SharedArrayBuffer = bytes.buffer.slice();
export {};

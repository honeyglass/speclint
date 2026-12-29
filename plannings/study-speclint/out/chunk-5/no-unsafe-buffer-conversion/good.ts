declare const buffer: Buffer;
declare const bytes: Uint8Array;
const a: Uint8Array = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
const b: Uint32Array = new Uint32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / Uint32Array.BYTES_PER_ELEMENT);
const c: Buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const d: ArrayBuffer | SharedArrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
export {};

declare const buffer: Buffer;
declare const bytes: Uint8Array;
new Uint8Array(buffer.buffer);
new Uint32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
Buffer.from(bytes.buffer);
bytes.buffer.slice();
export {};

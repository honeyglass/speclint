/// <reference lib="esnext.typedarrays" />
declare const bytes: Uint8Array;
declare const buffer: Buffer;
declare const lines: string[];
const encoded = bytes.toBase64();
const trimmed: string = encoded.replace(/=+$/, '');
const first: string = bytes.toBase64().replace('+', '-');
const dashed: string = bytes.toBase64().replaceAll('+', '-');
const decoded: string[] = lines.map(atob);
const part: string = buffer.toString('base64', 0, 8);
let line: string = bytes.toBase64();
const swapped: string = line.replaceAll('a', 'b');
export {};

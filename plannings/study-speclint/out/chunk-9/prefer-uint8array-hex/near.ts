/// <reference lib="esnext.typedarrays" />
declare const bytes: Uint8Array;
declare const buffer: Buffer;
declare const fields: string[];
const color: string = [12, 34, 56].map(channel => channel.toString(16).padStart(2, '0')).join('');
const pairs = Array.from(bytes, byte => byte.toString(16).padStart(2, '0'));
const joined: string = pairs.join('');
const parsed = fields.map(field => parseInt(field, 16));
const copy: Uint8Array = new Uint8Array(parsed);
const decoded: Uint8Array = Uint8Array.from(fields, field => parseInt(field, 16));
const Bytes = class extends Uint8Array {};
const head: string = buffer.toString('hex', 0, 4);
export {};

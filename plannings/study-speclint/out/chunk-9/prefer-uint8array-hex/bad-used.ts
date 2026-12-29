/// <reference lib="esnext.typedarrays" />
export {};
declare const text: string;
declare const offset: number;
declare const length: number;
declare const arrayBuffer: ArrayBuffer;
const bytes = new Uint8Array([0, 15, 255]);
const buffer = Buffer.alloc(16);
// #1
const a: string = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
// #2
const b: string = Array.from(bytes).map(byte => byte.toString(16).padStart(2, '0')).join('');
// #3
const c: string = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
// #4
const d: string = Array.from(bytes, byte => ('0' + byte.toString(16)).slice(-2)).join('');
// #5
const e: string = Array.prototype.map.call(bytes, byte => `0${byte.toString(16)}`.slice(-2)).join('');
// #6
const f: string = [].map.call(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
// #7
const g: string = Buffer.from(bytes).toString('hex');
// #8
const h: string = buffer.toString('hex');
// #9
const i: string = Buffer.from(arrayBuffer, offset, length).toString('hex');
// #10
const j: Buffer = Buffer.from(text, 'hex');
// #11
const k: Uint8Array = new Uint8Array(text.match(/.{2}/g).map(pair => Number.parseInt(pair, 16)));
// #12
const l: Uint8Array = Uint8Array.from(text.match(/.{2}/g), pair => parseInt(pair, 16));
// #13
const m: Uint8Array = Buffer.fromHex(text);

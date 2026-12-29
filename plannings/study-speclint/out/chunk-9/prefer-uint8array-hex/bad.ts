/// <reference lib="esnext.typedarrays" />
export {};
declare const text: string;
declare const offset: number;
declare const length: number;
const bytes = new Uint8Array([0, 15, 255]);
{
// #1
const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
{
// #2
const hex = Array.from(bytes).map(byte => byte.toString(16).padStart(2, '0')).join('');
}
{
// #3
const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
{
// #4
const hex = Array.from(bytes, byte => ('0' + byte.toString(16)).slice(-2)).join('');
}
{
// #5
const hex = Array.prototype.map.call(bytes, byte => `0${byte.toString(16)}`.slice(-2)).join('');
}
{
// #6
const hex = [].map.call(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
{
// #7
const hex = Buffer.from(bytes).toString('hex');
}
{
const buffer = Buffer.alloc(16);
// #8
const hex = buffer.toString('hex');
}
{
const buffer: ArrayBuffer = new ArrayBuffer(16);
// #9
const hex = Buffer.from(buffer, offset, length).toString('hex');
}
{
// #10
const bytes = Buffer.from(text, 'hex');
}
{
// #11
const bytes = new Uint8Array(text.match(/.{2}/g).map(pair => Number.parseInt(pair, 16)));
}
{
// #12
const bytes = Uint8Array.from(text.match(/.{2}/g), pair => parseInt(pair, 16));
}
{
// #13
const bytes = Buffer.fromHex(text);
}

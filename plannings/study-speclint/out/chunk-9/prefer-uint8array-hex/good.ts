/// <reference lib="esnext.typedarrays" />
export {};
declare const text: string;
declare const offset: number;
declare const length: number;
const bytes = new Uint8Array([0, 15, 255]);
const buffer = Buffer.alloc(16);
declare const arrayBuffer: ArrayBuffer;
{
// #1
const hex: string = bytes.toHex();
}
{
// #2
const hex: string = bytes.toHex();
}
{
// #3
const hex: string = buffer.toHex();
}
{
// #4
const hex: string = Buffer.from(arrayBuffer, offset, length).toHex();
}
{
// #5
const bytes: Uint8Array = Uint8Array.fromHex(text);
}
{
// #6
const bytes: Uint8Array = Uint8Array.fromHex(text);
}

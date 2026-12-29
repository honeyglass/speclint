/// <reference lib="esnext.typedarrays" />
declare const texts: string[];
declare const buffer: Buffer;
declare const chosen: BufferEncoding;
declare const either: 'base64' | 'hex';
declare const fixed: 'hex';
declare const anything: any;
const direct: Uint8Array = Uint8Array.fromHex('00ff');
const mapped: Uint8Array[] = texts.map(text => Uint8Array.fromHex(text));
const encoded: string = direct.toHex();
const passed: Buffer[] = texts.map(Buffer.from);
const read: string = buffer.toString(chosen);
const mixed: string = buffer.toString(either);
const loose: string = buffer.toString(anything);
const made: Buffer = Buffer.from('a', chosen);
const held: string = buffer.toString(fixed);
const loaded: Buffer = Buffer.from('00', fixed);
function render<Encoding extends BufferEncoding>(encoding: Encoding): string { return buffer.toString(encoding); }
export {};

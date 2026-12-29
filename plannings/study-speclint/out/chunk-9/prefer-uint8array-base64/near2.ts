/// <reference lib="esnext.typedarrays" />
declare const lines: string[];
declare const buffer: Buffer;
declare const chosen: BufferEncoding;
declare const either: 'base64' | 'hex';
declare const fixed: 'base64';
declare const anything: any;
declare function apply<Input, Output>(transform: (input: Input) => Output, input: Input): Output;
const decoded: string[] = lines.map(atob);
const encoded: string = apply(btoa, 'a');
const taken: (data: string) => string = atob;
const result: ReturnType<typeof btoa> = 'a';
const bytes: Uint8Array[] = lines.map(line => Uint8Array.fromBase64(line));
const buffers: Buffer[] = lines.map(line => Buffer.from(line));
const passed: Buffer[] = lines.map(Buffer.from);
const read: string = buffer.toString(chosen);
const mixed: string = buffer.toString(either);
const loose: string = buffer.toString(anything);
const made: Buffer = Buffer.from('a', chosen);
const held: string = buffer.toString(fixed);
const loaded: Buffer = Buffer.from('YQ==', fixed);
function run(decode: typeof atob) { return decode('YQ==').length; }
function render<Encoding extends BufferEncoding>(encoding: Encoding): string { return buffer.toString(encoding); }
export {};

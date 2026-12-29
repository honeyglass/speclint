declare const buffer: Buffer;
declare const encoding: Extract<BufferEncoding, `utf-${number}`>;
declare const chosen: BufferEncoding;
declare const either: 'utf8' | 'hex';
declare const anything: any;
const typed: string = buffer.toString(encoding);
const plain: string = buffer.toString('utf8');
const bare: string = buffer.toString();
const read: string = buffer.toString(chosen);
const mixed: string = buffer.toString(either);
const loose: string = buffer.toString(anything);
function decode(value: typeof encoding): string { return buffer.toString(value); }
function render<Encoding extends BufferEncoding>(value: Encoding): string { return buffer.toString(value); }
export {};

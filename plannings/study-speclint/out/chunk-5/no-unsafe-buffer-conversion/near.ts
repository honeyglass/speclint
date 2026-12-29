declare const data: ArrayBuffer;
declare const shared: SharedArrayBuffer;
declare const response: Response;
declare const bytes: Uint8Array;
const a: Uint8Array = new Uint8Array(data);
const b: Buffer = Buffer.from(data);
const c: ArrayBuffer = data.slice();
const d: SharedArrayBuffer = shared.slice();
async function load() { const view: Uint8Array = new Uint8Array(await response.arrayBuffer()); }
const e: Uint8Array = new Uint8Array(new ArrayBuffer(8));
const f: Uint8Array = bytes.slice();
const g: Buffer = Buffer.from('text');
export {};

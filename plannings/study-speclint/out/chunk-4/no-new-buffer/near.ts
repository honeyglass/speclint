/// <reference types="node" />
declare const Ctor: BufferConstructor;
class Frame extends Buffer {}
const a: Buffer = Buffer.from('text');
const b: Buffer = Buffer.alloc(4, 0);
const c: Buffer = new Ctor(4);
const d: boolean = a instanceof Frame;
const e: BufferConstructor = Buffer;
const f: Buffer = e.concat([a, b]);
const g: Uint8Array = new Uint8Array(4);
export {};

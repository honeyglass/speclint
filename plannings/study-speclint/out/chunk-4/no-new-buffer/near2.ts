/// <reference types="node" />
declare const Ctor: typeof Buffer;
const a: Buffer = new Ctor(8);
const b: Buffer = Buffer.from([1, 2]);
const c: Buffer = Buffer.alloc(8);
export {};

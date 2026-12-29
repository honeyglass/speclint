/// <reference types="node" />
export {};
declare global {
  interface BufferConstructor {
    new (...args: any[]): Refused<'unicorn/no-new-buffer: use Buffer.from() for data or Buffer.alloc() for a size instead of new Buffer().'>;
  }
}

/// <reference types="node" />
export {};
declare global {
  // One type parameter without a default: `class X extends Buffer` never sees this signature.
  interface BufferConstructor {
    new <Unused>(...args: any[]): Refused<'unicorn/no-new-buffer: use Buffer.from() for data or Buffer.alloc() for a size instead of new Buffer().'>;
  }
}

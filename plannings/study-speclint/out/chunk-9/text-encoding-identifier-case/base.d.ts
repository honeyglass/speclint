/// <reference types="node" />
export {};
declare global {
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString(encoding: 'utf-8'): Refused<'unicorn/text-encoding-identifier-case: write utf8.'>;
  }
}

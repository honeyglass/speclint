/// <reference types="node" />
export {};
declare global {
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString<Value>(encoding: 0 extends 1 & Value ? Value : never): string;
    toString(encoding: 'utf-8'): Refused<'unicorn/text-encoding-identifier-case: write utf8.'>;
    toString(encoding?: BufferEncoding, start?: number, end?: number): string;
  }
}

/// <reference types="node" />
export {};
declare global {
  interface BufferConstructor {
    from<Value>(string: string, encoding: 0 extends 1 & Value ? Value : never): Buffer<ArrayBuffer>;
    from(string: string, encoding: 'hex'): Refused<'unicorn/prefer-uint8array-hex: use Uint8Array.fromHex().'>;
    from(string: string, encoding?: BufferEncoding): Buffer<ArrayBuffer>;
  }
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString<Value>(encoding: 0 extends 1 & Value ? Value : never): string;
    toString(encoding: 'hex'): Refused<'unicorn/prefer-uint8array-hex: use toHex().'>;
    toString(encoding?: BufferEncoding, start?: number, end?: number): string;
  }
}

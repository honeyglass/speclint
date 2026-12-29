/// <reference types="node" />
export {};
declare global {
  function atob(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array.fromBase64().'>;
  function atob(data: string): string;
  function btoa(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array#toBase64().'>;
  function btoa(data: string): string;
  interface BufferConstructor {
    from<Value>(string: string, encoding: 0 extends 1 & Value ? Value : never): Buffer<ArrayBuffer>;
    from(string: string, encoding: 'base64' | 'base64url'): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array.fromBase64().'>;
    from(string: string, encoding?: BufferEncoding): Buffer<ArrayBuffer>;
  }
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString<Value>(encoding: 0 extends 1 & Value ? Value : never): string;
    toString(encoding: 'base64' | 'base64url'): Refused<'unicorn/prefer-uint8array-base64: use toBase64().'>;
    toString(encoding?: BufferEncoding, start?: number, end?: number): string;
  }
}

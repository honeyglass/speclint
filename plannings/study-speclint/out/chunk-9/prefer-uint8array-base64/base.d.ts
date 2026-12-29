/// <reference types="node" />
/// <reference lib="esnext.typedarrays" />
export {};
declare global {
  function atob(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array.fromBase64().'>;
  function btoa(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array#toBase64().'>;
  interface BufferConstructor {
    from(string: string, encoding: 'base64' | 'base64url'): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array.fromBase64().'>;
  }
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString(encoding: 'base64' | 'base64url'): Refused<'unicorn/prefer-uint8array-base64: use toBase64().'>;
  }
  interface Uint8Array<TArrayBuffer extends ArrayBufferLike> {
    toBase64(): string & { readonly base64: true };
  }
  interface String {
    replace(
      this: string & { readonly base64: true },
      searchValue: string | RegExp,
      replaceValue: string,
    ): Refused<'unicorn/prefer-uint8array-base64: pass alphabet or omitPadding to toBase64().'>;
    replaceAll(
      this: string & { readonly base64: true },
      searchValue: string | RegExp,
      replaceValue: string,
    ): Refused<'unicorn/prefer-uint8array-base64: pass alphabet or omitPadding to toBase64().'>;
  }
}

/// <reference types="node" />
/// <reference lib="esnext.typedarrays" />
export {};
type HexPair = string & { readonly hexPair: true };
type HexByte = number & { readonly hexByte: true };
declare global {
  interface Number {
    toString(radix: 16): string & { readonly hexDigits: true };
  }
  interface String {
    padStart(this: string & { readonly hexDigits: true }, maxLength: 2, fillString: '0'): HexPair;
  }
  interface Array<T> {
    join(this: HexPair[], separator: ''): Refused<'unicorn/prefer-uint8array-hex: use bytes.toHex().'>;
  }
  interface BufferConstructor {
    from(string: string, encoding: 'hex'): Refused<'unicorn/prefer-uint8array-hex: use Uint8Array.fromHex().'>;
  }
  interface Buffer<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> {
    toString(encoding: 'hex'): Refused<'unicorn/prefer-uint8array-hex: use toHex().'>;
  }
  function parseInt(string: string, radix: 16): HexByte;
  interface NumberConstructor {
    parseInt(string: string, radix: 16): HexByte;
  }
  interface Uint8ArrayConstructor {
    new (elements: HexByte[]): Refused<'unicorn/prefer-uint8array-hex: use Uint8Array.fromHex().'>;
    from<T>(source: ArrayLike<T>, mapfn: (value: T) => HexByte): Refused<'unicorn/prefer-uint8array-hex: use Uint8Array.fromHex().'>;
  }
}

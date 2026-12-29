/// <reference types="node" />
export {};
declare global {
  type WholeBuffer<B> = ArrayBuffer | SharedArrayBuffer extends B ? B : never;
  type ViewRefused = Refused<'unicorn/no-unsafe-buffer-conversion: pass view.byteOffset and view.byteLength with view.buffer.'>;
  interface Uint8ArrayConstructor {
    new <B extends ArrayBufferLike>(buffer: WholeBuffer<B>): ViewRefused;
  }
  interface BufferConstructor {
    from<B extends ArrayBufferLike>(arrayBuffer: WholeBuffer<B>): ViewRefused;
  }
  interface ArrayBuffer {
    slice(): ViewRefused;
  }
  interface SharedArrayBuffer {
    slice(): ViewRefused;
  }
}

/// <reference types="node" />
export {};
declare global {
  function atob(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array.fromBase64().'>;
  function atob(data: string): string;
  function btoa(data: string): Refused<'unicorn/prefer-uint8array-base64: use Uint8Array#toBase64().'>;
  function btoa(data: string): string;
}

declare const like: ArrayBufferLike;
const a: Uint8Array = new Uint8Array(like);
const b: Buffer = Buffer.from(like);
const c: ArrayBufferLike = like.slice(0);
export {};

export {};
declare const lib: { TypeError: TypeErrorConstructor };
// #1
const a: Error = new Error('unicorn');
// #2
const b: TypeError = new TypeError('unicorn');
// #3
const c: TypeError = new lib.TypeError('unicorn');

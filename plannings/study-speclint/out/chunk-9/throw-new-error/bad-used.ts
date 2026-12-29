export {};
declare const lib: { TypeError: TypeErrorConstructor };
// #1
const a: Error = Error('unicorn');
// #2
const b: TypeError = TypeError('unicorn');
// #3
const c: TypeError = lib.TypeError('unicorn');

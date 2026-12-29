export {};
declare const lib: { TypeError: TypeErrorConstructor };
function first() {
// #1
const error: Error = new Error('unicorn');
}
function second() {
// #2
throw new TypeError('unicorn');
}
function third() {
// #3
throw new lib.TypeError('unicorn');
}

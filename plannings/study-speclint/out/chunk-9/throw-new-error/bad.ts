export {};
declare const lib: { TypeError: TypeErrorConstructor };
function first() {
// #1
const error = Error('unicorn');
}
function second() {
// #2
throw TypeError('unicorn');
}
function third() {
// #3
throw lib.TypeError('unicorn');
}

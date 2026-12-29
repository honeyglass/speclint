export {};
declare const array: string[];
declare const arrayLike: ArrayLike<string>;
{
// #1
const string = array.join();
}
{
// #2
const string = Array.prototype.join.call(arrayLike);
}
{
// #3
const string = [].join.call(arrayLike);
}

export {};
declare const array: string[];
declare const arrayLike: ArrayLike<string>;
{
// #1
const string = array.join(',');
}
{
// #2
const string = array.join('|');
}
{
// #3
const string: string = Array.prototype.join.call(arrayLike, ',');
}
{
// #4
const string: string = [].join.call(arrayLike, ',');
}

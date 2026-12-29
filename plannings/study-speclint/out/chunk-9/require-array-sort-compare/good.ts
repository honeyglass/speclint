/// <reference lib="es2023.array" />
export {};
{
// #1
const numbers = [3, 1, 10, 2, 20];
numbers.toSorted((a, b) => a - b);
}
// #2
[5, 10, 15, 2, 25].sort((a, b) => a - b);
{
// #3
const names = ['Alice', 'bob', 'Charlie'];
names.sort((a, b) => a.localeCompare(b, undefined, {sensitivity: 'base'}));
}
{
// #4
const numbers = [3, 1, 4, 1, 5, 9];
numbers.sort((a, b) => b - a);
}

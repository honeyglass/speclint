export {};
declare const query: string;
{
// #1
const parameters = Object.fromEntries(new URLSearchParams(query));
}
{
// #2
const parameters = new Map(new URLSearchParams(query));
}
{
// #3
const parameters = new URLSearchParams(query);
}

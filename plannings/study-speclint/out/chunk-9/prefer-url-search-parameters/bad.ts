export {};
declare const query: string;
{
// #1
const parameters = Object.fromEntries(query.split('&').map(part => part.split('=')));
}
{
// #2
const parameters = new Map(query.split('&').map(part => part.split('=')));
}
{
// #3
const parameters = new URLSearchParams(query.split('&').map(part => part.split('=')));
}

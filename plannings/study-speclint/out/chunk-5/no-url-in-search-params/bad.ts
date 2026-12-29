declare const input: string;
const url = new URL(input);
{ const parameters = new URLSearchParams('https://example.com/?query=hello'); }
{ const parameters = new URLSearchParams(url.href); }
{ const parameters = new URLSearchParams(url); }
{ const parameters = new URLSearchParams(window.location.href); }
export {};

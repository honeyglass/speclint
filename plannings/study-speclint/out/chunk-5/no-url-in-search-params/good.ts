declare const input: string;
const url = new URL(input);
{ const parameters: URLSearchParams = new URL('https://example.com/?query=hello').searchParams; }
{ const parameters: URLSearchParams = new URLSearchParams(url.search); }
{ const parameters: URLSearchParams = url.searchParams; }
{ const parameters: URLSearchParams = new URLSearchParams(window.location.search); }
export {};

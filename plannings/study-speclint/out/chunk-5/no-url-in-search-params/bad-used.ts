declare const input: string;
const url = new URL(input);
const a: URLSearchParams = new URLSearchParams('https://example.com/?query=hello');
const b: URLSearchParams = new URLSearchParams(url.href);
const c: URLSearchParams = new URLSearchParams(url);
const d: URLSearchParams = new URLSearchParams(window.location.href);
export {};

declare const url: string;
declare const request: Request;
const a: Promise<Response> = fetch('/');
const b: Promise<Response> = fetch(url);
const c: Request = new Request(url);
const d: Promise<Response> = fetch(request, {method: 'GET'});
export {};

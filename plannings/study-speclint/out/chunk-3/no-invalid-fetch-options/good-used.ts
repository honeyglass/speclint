const a: Promise<Response> = fetch('/', {method: 'HEAD'});
const b: Request = new Request('/', {method: 'HEAD'});
const c: Promise<Response> = fetch('/', {method: 'POST', body: 'foo=bar'});
const d: Request = new Request('/', {method: 'POST', body: 'foo=bar'});
export {};

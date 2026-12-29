export async function f1() {
const response: Response = await fetch('/', {body: 'foo=bar'});
}
export async function f2() {
const request: Request = new Request('/', {body: 'foo=bar'});
}
export async function f3() {
const response: Response = await fetch('/', {method: 'GET', body: 'foo=bar'});
}
export async function f4() {
const request: Request = new Request('/', {method: 'GET', body: 'foo=bar'});
}

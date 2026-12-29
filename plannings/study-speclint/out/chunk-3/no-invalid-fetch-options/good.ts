export async function f1() {
const response: Response = await fetch('/', {method: 'HEAD'});
}
export async function f2() {
const request: Request = new Request('/', {method: 'HEAD'});
}
export async function f3() {
const response: Response = await fetch('/', {method: 'POST', body: 'foo=bar'});
}
export async function f4() {
const request: Request = new Request('/', {method: 'POST', body: 'foo=bar'});
}
